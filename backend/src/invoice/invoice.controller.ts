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
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { Invoice } from './invoice.model';

@ApiTags('faturas')
@Controller('faturas')
export class InvoiceController {
    constructor(private readonly invoiceService: InvoiceService) { }

    @Get('health')
    @ApiOperation({
        summary: 'Checar saúde do módulo',
        description: 'Retorna um status simples para confirmar que o controlador de faturas está operacional.'
    })
    @ApiResponse({ status: 200, description: 'O módulo está respondendo corretamente.' })
    getHealth() {
        return { status: 'ok', domain: 'invoice' };
    }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    @ApiOperation({
        summary: 'Processar PDF da Fatura',
        description: 'Recebe um arquivo PDF da CEMIG, utiliza IA para extrair os dados financeiros e de consumo, e retorna um objeto JSON estruturado. **Nota:** Esta operação não persiste dados no banco.'
    })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        description: 'Arquivo PDF da fatura de energia (ex: fatura_jan_2024.pdf)',
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    })
    @ApiResponse({
        status: 201,
        description: 'Dados extraídos com sucesso através do motor de IA.',
        schema: {
            example: {
                numero_cliente: '7204076116',
                mes_referencia: 'JAN/2024',
                energia_eletrica_qtde: 50,
                energia_eletrica_valor: 47.75,
                // ... outros campos
            }
        }
    })
    @ApiResponse({ status: 422, description: 'O arquivo enviado não é um PDF válido ou a IA não conseguiu interpretar os dados.' })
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
    @ApiOperation({
        summary: 'Confirmar e Salvar Fatura',
        description: 'Recebe os dados extraídos (e revisados pelo frontend) e os persiste permanentemente no banco de dados PostgreSQL.'
    })
    @ApiResponse({ status: 201, description: 'Fatura salva com sucesso e pronta para exibição no dashboard.', type: Invoice })
    @ApiResponse({ status: 500, description: 'Erro interno ao tentar persistir os dados no banco de dados.' })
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
    @ApiOperation({
        summary: 'Limpar Base de Dados',
        description: '⚠️ **Atenção:** Remove permanentemente todos os registros de faturas do banco de dados. Útil para resetar o ambiente de testes.'
    })
    @ApiResponse({ status: 200, description: 'Base de dados limpa com sucesso.' })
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
