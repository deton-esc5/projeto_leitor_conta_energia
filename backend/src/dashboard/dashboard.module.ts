import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { InvoiceModule } from '../invoice/invoice.module';

@Module({
    imports: [InvoiceModule],
    controllers: [DashboardController],
})
export class DashboardModule { }
