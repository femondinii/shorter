import { DynamicModule, Global, Module } from '@nestjs/common';
import { Env } from './env.schema';

export const APP_ENV = Symbol('APP_ENV');

@Global()
@Module({})
export class ConfigModule {
  static forRoot(env: Env): DynamicModule {
    return {
      module: ConfigModule,
      providers: [{ provide: APP_ENV, useValue: env }],
      exports: [APP_ENV],
    };
  }
}
