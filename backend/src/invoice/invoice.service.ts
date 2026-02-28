import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Invoice } from './invoice.model';
import * as pdf from 'pdf-parse';
import { AiService } from './ai.service';
import { Op } from 'sequelize';

@Injectable()
export class InvoiceService {
    private readonly logger = new Logger(InvoiceService.name);

    constructor(
        @InjectModel(Invoice)
        private invoiceModel: typeof Invoice,
        private aiService: AiService,
    ) { }

    async processInvoice(pdfBuffer: Buffer): Promise<any> {
        this.logger.log('Iniciando processamento de novo PDF...');
        const data = await pdf(pdfBuffer);

        this.logger.log(`Texto extraído do PDF (primeiros 200 caracteres): ${data.text.substring(0, 200).replace(/\n/g, ' ')}...`);

        const extractedData = await this.aiService.extractInvoiceData(data.text);
        this.logger.log('Dados extraídos pela IA com sucesso.');

        // Core business logic: Calculations
        const metrics = this.calculateMetrics(extractedData);

        const result = {
            ...extractedData,
            ...metrics,
        };

        this.logger.log(`Resultado final: Cliente ${result.numero_cliente}, Ref ${result.mes_referencia}`);
        return result;
    }

    private parseNumber(value: any): number {
        if (typeof value === 'number') return value;
        if (!value) return 0;

        // Remove currency symbols, units, and spaces. Replace comma with dot.
        const cleaned = String(value)
            .replace(/[R$\s]/g, '')
            .replace(/Kwh/gi, '')
            .replace(/\./g, '') // Remove dots (thousands separators in BR format)
            .replace(',', '.'); // Convert BR decimal comma to standard dot

        const parsed = parseFloat(cleaned);
        return isNaN(parsed) ? 0 : parsed;
    }

    private calculateMetrics(data: any) {
        const energia_eletrica_qtde = this.parseNumber(data.energia_eletrica_qtde);
        const energia_sceee_qtde = this.parseNumber(data.energia_sceee_qtde);
        const energia_eletrica_valor = this.parseNumber(data.energia_eletrica_valor);
        const energia_sceee_valor = this.parseNumber(data.energia_sceee_valor);
        const contrib_ilum_publica_municipal = this.parseNumber(data.contrib_ilum_publica_municipal);
        const restituicao_pagamento = this.parseNumber(data.restituicao_pagamento);

        const consumo_energia_eletrica_kwh = Number((energia_eletrica_qtde + energia_sceee_qtde).toFixed(2));
        const valor_total_sem_gd = Number((energia_eletrica_valor + energia_sceee_valor + contrib_ilum_publica_municipal).toFixed(2));

        return {
            consumo_energia_eletrica_kwh,
            valor_total_sem_gd,
            restituicao_pagamento: Number(restituicao_pagamento.toFixed(2)),
        };
    }

    async save(invoiceData: any): Promise<Invoice> {
        const metrics = this.calculateMetrics(invoiceData);
        return this.invoiceModel.create({
            ...invoiceData,
            ...metrics,
        });
    }

    async getDashboardStats() {
        return this.invoiceModel.findAll({
            order: [['created_at', 'DESC']], // Get most recently added first
            limit: 36, // Sufficient for a healthy view
        });
    }

    async clearAll() {
        return this.invoiceModel.destroy({ where: {}, truncate: true });
    }
}
