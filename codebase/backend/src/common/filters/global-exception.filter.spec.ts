import { BadRequestException, ConflictException, Logger, NotFoundException } from '@nestjs/common';
import { GlobalExceptionFilter, generateErrorId } from './global-exception.filter';

describe('GlobalExceptionFilter', () => {
  const filter = new GlobalExceptionFilter();
  const request = { method: 'GET', originalUrl: '/api/v1/links', url: '/api/v1/links' };

  beforeEach(() => jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined));
  afterEach(() => jest.restoreAllMocks());

  it('gera errorId no formato req_ + 10 hex', () => {
    expect(generateErrorId()).toMatch(/^req_[0-9a-f]{10}$/);
  });

  it('erro não tratado vira 500 com errorId, sem stack trace e com log', () => {
    const body = filter.buildBody(new Error('falha secreta do banco'), request);

    expect(body).toEqual({
      timestamp: expect.any(String),
      status: 500,
      error: 'Internal Server Error',
      message: 'Erro interno do servidor.',
      errorId: expect.stringMatching(/^req_[0-9a-f]{10}$/),
    });
    expect(JSON.stringify(body)).not.toContain('falha secreta');
    expect(Logger.prototype.error).toHaveBeenCalledWith(
      expect.stringContaining(body.errorId as string),
      expect.stringContaining('falha secreta do banco'),
    );
  });

  it('mantém mensagem e fieldErrors de erros de negócio', () => {
    const body = filter.buildBody(
      new ConflictException({ message: 'O apelido “promo” já está em uso. Escolha outro.', fieldErrors: { slug: 'Em uso' } }),
      request,
    );
    expect(body).toEqual({
      timestamp: expect.any(String),
      status: 409,
      error: 'Conflict',
      message: 'O apelido “promo” já está em uso. Escolha outro.',
      fieldErrors: { slug: 'Em uso' },
    });
  });

  it('traduz mensagens padrão do Nest para PT-BR', () => {
    expect(filter.buildBody(new NotFoundException('Cannot GET /x'), request).message).toBe('Recurso não encontrado.');
    expect(filter.buildBody(new BadRequestException(), request).message).toBe('Dados inválidos.');
  });

  it('erro 4xx de middleware usa o status dele e mensagem PT-BR', () => {
    const tooLarge = Object.assign(new Error('request entity too large'), { status: 413, type: 'entity.too.large' });
    expect(filter.buildBody(tooLarge, request)).toEqual({
      timestamp: expect.any(String),
      status: 413,
      error: 'Payload Too Large',
      message: 'Requisição grande demais.',
    });
  });
});
