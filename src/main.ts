import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { Env } from './config/environment';

const bootstrap = async (): Promise<void> => {
  const app = await NestFactory.create(AppModule);

  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('Кінотеатр API')
      .setDescription(
        'Розклад сеансів і бронювання місць на PostgreSQL з JWT-автентифікацією',
      )
      .setVersion('4')
      .addBearerAuth({
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Access-токен з POST /auth/login',
      })
      .addTag('auth')
      .addTag('films')
      .addTag('halls')
      .addTag('showings')
      .addTag('bookings')
      .build(),
  );
  SwaggerModule.setup('docs', app, document);

  const port = app.get(ConfigService<Env, true>).get('PORT', { infer: true });
  await app.listen(port);
  console.info(`Cinema API → http://localhost:${port} (docs: /docs)`);
};

void bootstrap();
