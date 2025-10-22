import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORSを有効化（フロントから叩けるように）
  app.enableCors();

  // API全体に共通でかかるバリデーション設定（不要プロパティ弾く＆型変換）
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );

  // Swagger（APIの設計書＋テストUIを自動生成）
  const config = new DocumentBuilder()
    .setTitle('NestJS Mock API')
    .setDescription('LokiJS を使ったモックDB API')
    .setVersion('1.0.0')
    .build();
  const doc = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, doc);

  await app.listen(3000);
  console.log('http://localhost:3000  /  http://localhost:3000/docs');
}
bootstrap().catch((err) => {
  console.error('Bootstrap failed:', err);
});
