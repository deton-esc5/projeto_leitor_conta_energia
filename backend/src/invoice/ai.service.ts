import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  async extractInvoiceData(text: string): Promise<any> {
    if (!text || text.trim().length === 0) {
      throw new Error('Nenhum texto extraído do PDF.');
    }

    const apiKey = (process.env.AI_API_KEY || '').trim().replace(/^["']|["']$/g, '');
    const ollamaModel = (process.env.OLLAMA_MODEL || '').trim();

    try {
      if (!apiKey || apiKey === '') {
        throw new Error('No cloud configuration');
      }
      // Attempt Cloud Providers first
      if (apiKey.startsWith('sk-')) {
        return await this.callOpenAI(apiKey, text);
      } else if (apiKey.startsWith('AIzaSy')) {
        return await this.callGemini(apiKey, text);
      } else if (apiKey.startsWith('xai-') || apiKey.startsWith('gsk-')) {
        return await this.callGrok(apiKey, text);
      }

      // If no cloud key is provided, we go straight to Ollama check
      throw new Error('No cloud configuration');
    } catch (cloudError: any) {
      // If cloud fails (or wasn't configured) and Ollama is available, use fallback
      if (ollamaModel) {
        this.logger.warn(`Provedor de nuvem falhou ou não configurado (${cloudError.message}). Usando Ollama (Modelo: ${ollamaModel}) como alternativa local.`);
        try {
          return await this.callOllama(ollamaModel, text);
        } catch (ollamaError: any) {
          throw new Error(`Falha crítica: Tanto a nuvem quanto o Ollama falharam. (Ollama: ${ollamaError.message})`);
        }
      }

      // If no Ollama fallback is available, throw the original error or a clearer config error
      if (cloudError.message === 'No cloud configuration') {
        throw new Error('Configuração de IA ausente. Configure uma chave (sk-..., AIzaSy... ou xai-...) ou utilize o Ollama (OLLAMA_MODEL=...).');
      }
      throw cloudError;
    }
  }

  private getBasePrompt(text: string): string {
    return `
      Atue como um especialista em análise de faturas de energia da CEMIG (Minas Gerais).
      Sua tarefa é extrair dados específicos da tabela "Itens da Fatura".

      REGRAS DE EXTRAÇÃO:
      1. Localize a tabela que contém as colunas "Itens da Fatura", "Unid.", "Quant.", e "Valor (R$)".
      2. Para os campos de "energia", extraia APENAS os valores que estão na linha exata da descrição mencionada.
      3. Se um valor numérico contiver vírgula, converta para ponto (ex: 47,75 -> 47.75).
      4. Retorne APENAS o JSON, sem textos adicionais.

      Campos Necessários:
      - numero_cliente: Localize o campo "Nº DO CLIENTE".
      - mes_referencia: Localize "Referente a" ou "Mês/Ano". Formato: MMM/AAAA.
      - energia_eletrica_qtde: Valor na coluna "Quant." para a linha "Energia Elétrica".
      - energia_eletrica_valor: Valor na coluna "Valor (R$)" para a linha "Energia Elétrica".
      - energia_sceee_qtde: Valor na coluna "Quant." para a linha "Energia SCEE s/ ICMS".
      - energia_sceee_valor: Valor na coluna "Valor (R$)" para a linha "Energia SCEE s/ ICMS".
      - energia_compensada_gd_qtde: Valor na coluna "Quant." para a linha "Energia compensada GD I".
      - energia_compensada_gd_valor: Valor na coluna "Valor (R$)" para a linha "Energia compensada GD I" (mantenha o sinal negativo se houver).
      - contrib_ilum_publica_municipal: Valor na coluna "Valor (R$)" para a linha "Contrib Ilum Publica Municipal".
      - restituicao_pagamento: Valor na coluna "Valor (R$)" para a linha "Restituição de Pagamento" ou similar.

      EXEMPLO DE FORMATO DE SAÍDA (Use estes campos, mas extraia os valores REAIS do texto abaixo):
      {
        "numero_cliente": "0000000000",
        "mes_referencia": "MMM/AAAA",
        "energia_eletrica_qtde": 0,
        "energia_eletrica_valor": 0.00,
        "energia_sceee_qtde": 0,
        "energia_sceee_valor": 0.00,
        "energia_compensada_gd_qtde": 0,
        "energia_compensada_gd_valor": 0.00,
        "contrib_ilum_publica_municipal": 0.00,
        "restituicao_pagamento": 0.00
      }

      TEXTO DA FATURA (EXTRAIA OS DADOS DAQUI):
      ${text}

      IMPORTANT: Do not return the example values. Return the specific data found in the text above.
    `;
  }

  private async callOpenAI(apiKey: string, text: string): Promise<any> {
    this.logger.log('Usando provedor: OpenAI');
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-4-turbo-preview',
          messages: [{ role: 'user', content: this.getBasePrompt(text) }],
          temperature: 0,
          response_format: { type: 'json_object' },
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        },
      );
      return JSON.parse(response.data.choices[0].message.content);
    } catch (error: any) {
      this.handleApiError(error, 'OpenAI');
    }
  }

  private async callGemini(apiKey: string, text: string): Promise<any> {
    this.logger.log('Usando provedor: Google Gemini');
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const response = await axios.post(
        url,
        {
          contents: [{ parts: [{ text: this.getBasePrompt(text) + '\nIMPORTANT: Return ONLY raw JSON.' }] }],
          generationConfig: {
            temperature: 0,
            responseMimeType: 'application/json',
          },
        },
        { headers: { 'Content-Type': 'application/json' } },
      );
      const content = response.data.candidates[0].content.parts[0].text;
      return JSON.parse(content);
    } catch (error: any) {
      this.handleApiError(error, 'Gemini');
    }
  }

  private async callGrok(apiKey: string, text: string): Promise<any> {
    this.logger.log('Usando provedor: xAI (Grok)');
    try {
      const response = await axios.post(
        'https://api.x.ai/v1/chat/completions',
        {
          model: 'grok-beta',
          messages: [{ role: 'user', content: this.getBasePrompt(text) }],
          temperature: 0,
          stream: false
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        },
      );
      const content = response.data.choices[0].message.content;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      return JSON.parse(jsonMatch ? jsonMatch[0] : content);
    } catch (error: any) {
      this.handleApiError(error, 'Grok');
    }
  }

  private async callOllama(model: string, text: string): Promise<any> {
    const baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.logger.log(`Iniciando processamento local com Ollama (Modelo: ${model})...`);
    this.logger.log('Nota: A primeira execução pode demorar alguns segundos para carregar o modelo na memória.');

    try {
      const startTime = Date.now();
      const response = await axios.post(
        `${baseUrl}/api/chat`,
        {
          model: model,
          messages: [{ role: 'user', content: this.getBasePrompt(text) }],
          stream: false,
          format: 'json',
          options: {
            temperature: 0
          }
        },
        {
          timeout: 240000 // 4 minutes timeout for slow local models
        }
      );

      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      this.logger.log(`Ollama respondeu em ${duration}s.`);

      const content = response.data.message.content;
      return typeof content === 'string' ? JSON.parse(content) : content;
    } catch (error: any) {
      if (error.code === 'ECONNABORTED') {
        this.logger.error('O tempo limite do Ollama excedeu (4 minutos). O modelo pode ser muito pesado para esta máquina.');
        throw new Error('O Ollama demorou muito para responder. Tente um modelo mais leve como llama3.2:1b ou mistral.');
      }
      this.logger.error(`Erro no Ollama: ${error.message}`);
      throw new Error(`Falha ao conectar com o Ollama em ${baseUrl}. Certifique-se de que ele está rodando e o modelo está disponível.`);
    }
  }

  private handleApiError(error: any, provider: string) {
    this.logger.error(`Erro no provedor ${provider}:`, error.message);
    if (error.response?.status === 401) {
      throw new Error(`A chave de API do ${provider} é inválida ou expirou.`);
    }
    throw new Error(`Falha na comunicação com o serviço ${provider}.`);
  }
}
