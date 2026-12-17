import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface HealthResponse {
  status: 'ok';
  database: 'up';
  timestamp: string;
}

export const HEALTH_DB_TIMEOUT_MS = 3000;

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check(): Promise<HealthResponse> {
    try {
      await this.withTimeout(this.prisma.$queryRaw`SELECT 1`, HEALTH_DB_TIMEOUT_MS);
    } catch {
      throw new ServiceUnavailableException('Serviço indisponível: banco de dados inacessível.');
    }
    return { status: 'ok', database: 'up', timestamp: new Date().toISOString() };
  }

  private withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`Timeout de ${ms} ms no healthcheck do banco`)), ms);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
  }
}
