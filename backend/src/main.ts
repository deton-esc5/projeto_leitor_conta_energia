import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
    const logger = new Logger('Bootstrap');
    const app = await NestFactory.create(AppModule);

    app.enableCors(); // Enable CORS for frontend communication

    const port = process.env.PORT || 3000;
    await app.listen(port);

    logger.log(`Backend is running on: http://localhost:${port}`);
}
bootstrap();
