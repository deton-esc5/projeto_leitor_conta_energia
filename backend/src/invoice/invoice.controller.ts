import {
    Controller,
    Post,
    Body,
    UploadedFile,
    UseInterceptors,
    Get,
    ParseFilePipe,
    FileTypeValidator,
    HttpException,
    HttpStatus
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InvoiceService } from './invoice.service';

@Controller('faturas')
export class InvoiceController {
    constructor(private readonly invoiceService: InvoiceService) { }

    @Get('health')
    getHealth() {
        return { status: 'ok', domain: 'invoice' };
    }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    async uploadFile(
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new FileTypeValidator({ fileType: 'pdf' }),
                ],
            }),
        ) file: Express.Multer.File,
    ) {
        try {
            return await this.invoiceService.processInvoice(file.buffer);
        } catch (error) {
            throw new HttpException(
                'Erro ao processar fatura. Certifique-se de que o PDF é válido.',
                HttpStatus.UNPROCESSABLE_ENTITY,
            );
        }
    }

    @Post('confirmar')
    async confirmInvoice(@Body() invoiceData: any) {
        try {
            return await this.invoiceService.save(invoiceData);
        } catch (error) {
            throw new HttpException(
                'Erro ao salvar fatura no banco de dados.',
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    @Get('limpar')
    async clearAll() {
        try {
            await this.invoiceService.clearAll();
            return { message: 'Todas as faturas foram removidas com sucesso.' };
        } catch (error) {
            throw new HttpException(
                'Erro ao limpar banco de dados.',
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }
}
