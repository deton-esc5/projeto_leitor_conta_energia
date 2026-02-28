import { Controller, Get } from '@nestjs/common';
import { InvoiceService } from '../invoice/invoice.service';

@Controller('dashboard')
export class DashboardController {
    constructor(private readonly invoiceService: InvoiceService) { }

    @Get('stats')
    async getStats() {
        return this.invoiceService.getDashboardStats();
    }
}
