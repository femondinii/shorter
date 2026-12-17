import { HttpStatus, INestApplication, ServiceUnavailableException } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { AddressInfo } from 'node:net';
import { GlobalExceptionFilter } from '../../common/filters/global-exception.filter';
import { PrismaService } from '../../prisma/prisma.service';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let app: INestApplication;
  let baseUrl: string;
  const prisma = { $queryRaw: jest.fn() };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: PrismaService, useValue: prisma },
        { provide: APP_FILTER, useClass: GlobalExceptionFilter },
      ],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    await app.listen(0, '127.0.0.1');
    const { port } = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${port}`;
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => prisma.$queryRaw.mockReset());

  it('responde 200 quando o SELECT 1 funciona', async () => {
    prisma.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);

    const response = await fetch(`${baseUrl}/health`);
    const body = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(HttpStatus.OK);
    expect(body).toMatchObject({ status: 'ok', database: 'up' });
    expect(new Date(body.timestamp as string).toString()).not.toBe('Invalid Date');
    expect(prisma.$queryRaw).toHaveBeenCalledTimes(1);
  });

  it('responde 503 no formato padrão de erro quando o banco falha', async () => {
    prisma.$queryRaw.mockRejectedValue(new Error("Can't reach database server"));

    const response = await fetch(`${baseUrl}/health`);
    const body = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(HttpStatus.SERVICE_UNAVAILABLE);
    expect(body).toEqual({
      timestamp: expect.any(String),
      status: 503,
      error: 'Service Unavailable',
      message: 'Serviço indisponível: banco de dados inacessível.',
    });
  });

  it('lança ServiceUnavailableException quando o banco não responde a tempo', async () => {
    jest.useFakeTimers();
    try {
      prisma.$queryRaw.mockReturnValue(new Promise(() => undefined));
      const controller = app.get(HealthController);
      const pending = controller.check();
      jest.advanceTimersByTime(3000);
      await expect(pending).rejects.toBeInstanceOf(ServiceUnavailableException);
    } finally {
      jest.useRealTimers();
    }
  });
});
