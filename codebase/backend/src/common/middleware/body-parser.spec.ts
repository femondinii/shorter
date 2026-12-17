import { Body, Controller, INestApplication, Post } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { AddressInfo } from 'node:net';
import { GlobalExceptionFilter } from '../filters/global-exception.filter';
import { INVALID_BODY_MESSAGE, registerBodyParsers } from './body-parser';

@Controller('eco')
class EchoController {
  @Post()
  echo(@Body() body: unknown): unknown {
    return body;
  }
}

describe('registerBodyParsers', () => {
  let app: INestApplication;
  let url: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [EchoController],
      providers: [{ provide: APP_FILTER, useClass: GlobalExceptionFilter }],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false, bodyParser: false });
    registerBodyParsers(app);
    await app.listen(0, '127.0.0.1');
    url = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}/eco`;
  });

  afterAll(async () => {
    await app.close();
  });

  it('lê JSON válido normalmente', async () => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://exemplo.com' }),
    });
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ url: 'https://exemplo.com' });
  });

  it('responde 400 em PT-BR para JSON malformado, sem a mensagem do parser', async () => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{x',
    });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      timestamp: expect.any(String),
      status: 400,
      error: 'Bad Request',
      message: INVALID_BODY_MESSAGE,
    });
  });
});
