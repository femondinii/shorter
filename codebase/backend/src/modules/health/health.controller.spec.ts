import { HttpStatus, INestApplication, Logger } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { AddressInfo } from 'node:net';
import { AppException } from '../../common/errors/app.exception';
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

  beforeEach(() => {
    prisma.$queryRaw.mockReset();
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => jest.restoreAllMocks());

  it('responde 200 quando o SELECT 1 funciona', async () => {
    prisma.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);

    const response = await fetch(`${baseUrl}/health`);
    const body = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(HttpStatus.OK);
    expect(body).toMatchObject({ status: 'ok', database: 'up' });
    expect(new Date(body.timestamp as string).toString()).not.toBe('Invalid Date');
    expect(prisma.$queryRaw).toHaveBeenCalledTimes(1);
  });

  it('responde 503 SERVICE_UNAVAILABLE e registra a causa quando o banco falha', async () => {
    prisma.$queryRaw.mockRejectedValue(new Error("Can't reach database server"));

    const response = await fetch(`${baseUrl}/health`);
    const body = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(HttpStatus.SERVICE_UNAVAILABLE);
    expect(body).toEqual({ status: 503, code: 'SERVICE_UNAVAILABLE', message: 'Database unavailable' });
    expect(Logger.prototype.error).toHaveBeenCalledWith(
      'Database health check failed',
      expect.stringContaining("Can't reach database server"),
    );
  });

  it('falha com SERVICE_UNAVAILABLE quando o banco não responde a tempo', async () => {
    jest.useFakeTimers();
    try {
      prisma.$queryRaw.mockReturnValue(new Promise(() => undefined));
      const controller = app.get(HealthController);
      const pending = controller.check();
      jest.advanceTimersByTime(3000);
      await expect(pending).rejects.toBeInstanceOf(AppException);
      await expect(pending).rejects.toMatchObject({ code: 'SERVICE_UNAVAILABLE' });
    } finally {
      jest.useRealTimers();
    }
  });
});
