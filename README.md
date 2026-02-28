# ⚡ Energy Bill Reader AI

Sistema Full Stack de leitura e processamento de faturas de energia utilizando Inteligência Artificial para extração automática de dados de faturas em PDF.

## 🚀 Tecnologias

- **Backend:** NestJS, Sequelize (PostgreSQL), PDF-parse, Axios, Jest.
- **Frontend:** React (Vite), Styled Components, Framer Motion, Ant Design, Recharts.
- **Infra:** Docker & Docker Compose.

---

## 🛠️ Configuração Inicial

### 1. Requisitos
- Docker e Docker Compose instalados.
- Node.js (v18+) e npm.

### 2. Infraestrutura (Banco de Dados)
Suba o container do PostgreSQL:
```bash
docker-compose up -d
```

### 3. Backend
No diretório `/backend`:
1. Copie o arquivo de exemplo e configure suas variáveis:
   ```bash
   cp .env.example .env
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie o servidor:
   ```bash
   npm run start:dev
   ```

### 4. Frontend
No diretório `/frontend`:
1. Instale as dependências:
   ```bash
   npm install
   ```
2. Inicie a aplicação React:
   ```bash
   npm run dev
   ```

---

## 🤖 Inteligência Artificial e Resiliência

O sistema possui uma arquitetura de IA flexível e resiliente, suportando múltiplos provedores e processamento local.

### 🔌 Provedores Suportados (Auto-detecção)
O sistema detecta automaticamente o provedor baseado no formato da `AI_API_KEY` no `.env`:
- **OpenAI:** Chaves que começam com `sk-...`
- **Google Gemini:** Chaves que começam com `AIzaSy...`
- **xAI (Grok):** Chaves que começam com `xai-...` ou `gsk-...`

### 🏠 Processamento Local (Ollama)
Para testes offline ou sem custos de API, o sistema integra-se ao **Ollama**.
1. Instale o [Ollama](https://ollama.com/).
2. Baixe o modelo desejado (ex: `ollama pull llama3.2:3b`).
3. Configure `OLLAMA_MODEL=llama3.2:3b` no seu `.env`.

### 🔄 Lógica Híbrida (Fallback Automático)
O sistema opera em modo de **resiliência máxima**:
1. **Prioridade:** Tenta processar a fatura usando o provedor de nuvem configurado.
2. **Fallback:** Caso a nuvem falhe (erro de chave, limite atingido ou sem internet), o sistema **pivota automaticamente** para o Ollama local.
3. **Falha Crítica:** Se nem a nuvem nem o Ollama estiverem disponíveis, o sistema reporta o erro de configuração ao usuário.

---

## 🧪 Testes

### Backend
Para rodar os testes unitários de lógica de cálculo:
```bash
cd backend
npm run test
```

### Frontend
Para rodar os testes de componentes:
```bash
cd frontend
npm run test
```

---

## 🛡️ Segurança e Padrões
- **SOLID & Clean Code:** O projeto foi arquitetado separando responsabilidades entre modelos, serviços e controladores.
- **Validação:** Uploads de arquivos são validados no backend para aceitar apenas formatos PDF.
- **Tratamento de Erros:** Respostas padronizadas via NestJS Global Filters/Pipes.

---

## 📖 Documentação da API (Swagger)

O projeto utiliza **Swagger (OpenAPI 3.0)** para documentação interativa das rotas. Com o backend rodando, você pode acessar:

📍 **Swagger UI:** [http://localhost:3000/api](http://localhost:3000/api)

Através desta interface, é possível:
- Visualizar todos os endpoints disponíveis.
- Consultar os modelos de dados (Schemas).
- Realizar testes de chamadas (incluindo upload de PDFs) sem necessidade de ferramentas externas como Postman ou Insomnia.

---



Desenvolvido com 💙 por Everton Luis da Silva utilizando a tecnologia Google Antigravity.



---

## 🧠 Prompts utilizados para o desenvolvimento inicial do projeto:

## 1º Prompt: Infraestrutura e Setup Inicial
Foco: Docker, Árvore de Arquivos e Dependências.

"Atue como um Desenvolvedor Senior Full Stack. Preciso criar um sistema de leitura de faturas de energia com IA.

Passo 1: Gere a estrutura de pastas do projeto (Monorepo ou pastas separadas para /backend e /frontend).
Passo 2: Forneça o arquivo docker-compose.yml configurado com PostgreSQL e as variáveis de ambiente necessárias (.env.example).
Passo 3: Liste as dependências principais que devo instalar no NestJS (Sequelize, PDF-parse, Axios, Jest) e no React (Styled Components, Framer Motion, Ant Design, Recharts, Testing Library)."



## 2º Prompt: O Coração do Backend (Modelagem e IA)
Foco: Banco de dados, Service de IA e Engenharia de Prompt.

"Agora vamos focar no Backend (NestJS + Sequelize).

1. Crie o Schema do Banco de Dados para as faturas, incluindo os campos extraídos e as variáveis calculadas (consumo_energia_eletrica_kwh, valor_total_sem_gd, etc).

2. Implemente o Service de Integração com IA. Crie a 'Engenharia de Prompt' para garantir que o LLM retorne estritamente um JSON com: numero_cliente, mes_referencia, energia_eletrica_qtde/valor, energia_sceee_s_icms_qtde/valor, energia_compensada_gd_i_qtde/valor, contrib_ilum_publica_municipal.

3. Implemente a lógica de negócio que realiza os cálculos automáticos antes de salvar no banco, seguindo as fórmulas:

Consumo = energia_eletrica + energia_sceee.

Valor sem GD = soma de todos os valores exceto a compensação GD."



## 3º Prompt: APIs, Controllers e Testes de Back
Foco: Endpoints REST e Resiliência.

"Com os Services prontos, implemente os Controllers do NestJS:

1. POST /faturas/upload: Recebe PDF, chama a IA, calcula os valores e retorna o JSON para o frontend validar (ainda não salva).

2. POST /faturas/confirmar: Salva os dados validados no PostgreSQL.

3. GET /dashboard/stats: Retorna os dados agregados dos últimos 6 meses para os gráficos.

4. Testes: Crie um teste unitário com Jest para o Service de cálculo, utilizando um Mock da resposta da IA para garantir que a lógica de soma/subtração está correta."



## 4º Prompt: Frontend - UI/UX e Dashboards
Foco: React, Styled Components e Gráficos.

"Vamos para o Frontend (React). Siga conceitos modernos de UI/UX:

1. Configure o Styled Components com um tema moderno (Dark ou Clean Blue).

2. Crie o Dashboard Principal usando Recharts/Chart.js:

   > Um gráfico de barras comparando Consumo (kWh) vs Valor (R$) dos últimos 12 meses.

   > Um gráfico de linha mostrando a variação de economia GD.

3. Implemente a área de Upload (Drag-and-drop) com Framer Motion para animações.

4. Após o upload, exiba um card de 'Conferência de Dados' com os valores vindos da API e um botão de 'Confirmar' ou 'Refresh'."



## 5º Prompt: Refinamento, Segurança e README
Foco: Finalização e Documentação.

"Para finalizar o projeto com excelência:

1. Aplique validações de segurança: trate erros de upload (arquivos que não são PDF) e falhas de conexão com a IA.

2. Implemente um React Context para gerenciar os dados das faturas globalmente na aplicação.

3. Escreva um README.md profissional explicando:

> Como subir o banco via Docker.

> Como configurar as chaves de API da IA.

> Como rodar os testes unitários no back e no front.

4. Garanta que o código segue estritamente o SOLID e Clean Code."

---

### Obs.:  Foram utilizados outros prompts para refinamento e correção de bugs durante o desenvolvimento do projeto. Também foram implementadas algumas lógicas manualmente para a finalização do projeto.

### Obs.:  O tempo de trabalho dedicado para esse projeto foi de aproximadamente 6 horas.