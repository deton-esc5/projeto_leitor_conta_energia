import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { InvoiceController } from './invoice.controller';
import { InvoiceService } from './invoice.service';
import { AiService } from './ai.service';
import { Invoice } from './invoice.model';

@Module({
    imports: [SequelizeModule.forFeature([Invoice])],
    controllers: [InvoiceController],
    providers: [InvoiceService, AiService],
    exports: [InvoiceService],
})
export class InvoiceModule { }
