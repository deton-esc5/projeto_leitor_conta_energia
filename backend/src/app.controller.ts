import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
    @Get()
    getHello() {
        return {
            status: 'ok',
            message: 'Energy Bill API is running',
            documentation: 'Acesse /faturas para endpoints de faturas'
        };
    }
}
