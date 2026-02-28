import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
    const logger = new Logger('Bootstrap');
    const app = await NestFactory.create(AppModule);

    app.enableCors(); // Enable CORS for frontend communication

    // Swagger Configuration
    const config = new DocumentBuilder()
        .setTitle('Energy Bill Reader AI - API')
        .setDescription(
            'API RESTful robusta para automação da leitura de faturas de energia da CEMIG.\n\n' +
            '### 🚀 Funcionalidades Principais:\n' +
            '- **Extração via IA:** Processamento de PDFs e conversão para JSON estruturado.\n' +
            '- **Gestão de Dados:** Armazenamento persistente e validação de faturas confirmadas.\n' +
            '- **Analytics:** Geração de estatísticas para visualização de consumo e economia.\n\n' +
            '*Desenvolvido com NestJS, Sequelize e Google Antigravity.*'
        )
        .setVersion('1.0.0')
        .addTag('faturas', 'Módulos para processamento, upload e persistência de dados de energia.')
        .addTag('dashboard', 'Módulos para agregação de dados e telemetria de consumo.')
        .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document);

    const port = process.env.PORT || 3000;
    await app.listen(port);

    logger.log(`Backend is running on: http://localhost:${port}`);
    logger.log(`Swagger documentation available at: http://localhost:${port}/api`);
}
bootstrap();
