import { Test, TestingModule } from '@nestjs/testing';
import { InvoiceService } from '../src/invoice/invoice.service';
import { AiService } from '../src/invoice/ai.service';
import { getModelToken } from '@nestjs/sequelize';
import { Invoice } from '../src/invoice/invoice.model';

describe('InvoiceService', () => {
    let service: InvoiceService;
    let aiService: AiService;

    const mockInvoiceModel = {
        create: jest.fn().mockImplementation((dto) => Promise.resolve({ id: 'uuid', ...dto })),
        findAll: jest.fn(),
    };

    const mockAiService = {
        extractInvoiceData: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                InvoiceService,
                {
                    provide: AiService,
                    useValue: mockAiService,
                },
                {
                    provide: getModelToken(Invoice),
                    useValue: mockInvoiceModel,
                },
            ],
        }).compile();

        service = module.get<InvoiceService>(InvoiceService);
        aiService = module.get<AiService>(AiService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should calculate metrics correctly (Energy + SCEEE + Restituicao)', async () => {
        const mockData = {
            energia_eletrica_qtde: 50,
            energia_eletrica_valor: 47.95,
            energia_sceee_qtde: 457,
            energia_sceee_valor: 232.06,
            contrib_ilum_publica_municipal: 42.75,
            restituicao_pagamento: 15.50,
        };

        const result = (service as any).calculateMetrics(mockData);

        expect(result.consumo_energia_eletrica_kwh).toBe(507);
        expect(result.valor_total_sem_gd).toBeCloseTo(322.76);
        expect(result.restituicao_pagamento).toBe(15.50);
    });

    it('should handle missing fields as zero in calculation', async () => {
        const mockData = {
            energia_eletrica_qtde: '50',
            energia_eletrica_valor: '47,95',
            // Missing other fields
        };

        const result = (service as any).calculateMetrics(mockData);

        expect(result.consumo_energia_eletrica_kwh).toBe(50);
        expect(result.valor_total_sem_gd).toBe(47.95);
        expect(result.restituicao_pagamento).toBe(0);
    });
});
