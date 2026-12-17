import 'reflect-metadata';
import { Logger, RequestMethod } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { registerBodyParsers } from './common/middleware/body-parser';
import { InvalidEnvError, validateEnv } from './config/env.schema';

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');

  let env;
  try {
    env = validateEnv(process.env);
  } catch (error) {
    if (error instanceof InvalidEnvError) {
      logger.error(error.message);
      process.exit(1);
    }
    throw error;
  }

  // bodyParser desligado: registerBodyParsers responde JSON malformado em PT-BR.
  const app = await NestFactory.create(AppModule.forRoot(env), { bodyParser: false });

  app.setGlobalPrefix('api/v1', {
    exclude: [{ path: 'health', method: RequestMethod.GET }],
  });
  registerBodyParsers(app);
  app.use(cookieParser());
  app.enableShutdownHooks();

  await app.listen(env.PORT, '0.0.0.0');
  logger.log(`Backend ouvindo na porta ${env.PORT} (${env.NODE_ENV})`);
}

void bootstrap();
