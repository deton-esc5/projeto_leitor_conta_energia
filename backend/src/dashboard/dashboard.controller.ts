import { Controller, Get } from '@nestjs/common';
import { InvoiceService } from '../invoice/invoice.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('dashboard')
@Controller('dashboard')
export class DashboardController {
    constructor(private readonly invoiceService: InvoiceService) { }

    @Get('stats')
    @ApiOperation({
        summary: 'Dados Agregados para o Dashboard',
        description: 'Retorna um array de estatísticas mensais (Consumo kWh, Valor Total, Economia GD) agrupadas por mês de referência para construção de gráficos.'
    })
    @ApiResponse({
        status: 200,
        description: 'Telemetria recuperada com sucesso.',
        schema: {
            type: 'array',
            items: {
                example: {
                    mes_referencia: 'JAN/2024',
                    consumo_energia_eletrica_kwh: 506,
                    valor_total_sem_gd: 329.6,
                    economia_gd: 222.22
                }
            }
        }
    })
    async getStats() {
        return this.invoiceService.getDashboardStats();
    }
}
