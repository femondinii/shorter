import {
  BadRequestException,
  ConflictException,
  HttpStatus,
  Logger,
  MethodNotAllowedException,
  NotFoundException,
  ParseUUIDPipe,
} from '@nestjs/common';
import { AppException } from '../errors/app.exception';
import { ErrorCode, FieldErrorCode } from '../errors/error-codes';
import { GlobalExceptionFilter, generateErrorId } from './global-exception.filter';

describe('GlobalExceptionFilter', () => {
  const filter = new GlobalExceptionFilter();
  const request = { method: 'GET', originalUrl: '/api/v1/links' };

  beforeEach(() => jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined));
  afterEach(() => jest.restoreAllMocks());

  it('gera errorId no formato req_ + 10 hex', () => {
    expect(generateErrorId()).toMatch(/^req_[0-9a-f]{10}$/);
  });

  it('usa code, message e fieldErrors de uma AppException', () => {
    const exception = new AppException(HttpStatus.CONFLICT, ErrorCode.CONFLICT, 'Slug already in use', {
      slug: FieldErrorCode.TAKEN,
    });

    expect(filter.buildBody(exception, request)).toEqual({
      status: 409,
      code: 'CONFLICT',
      message: 'Slug already in use',
      fieldErrors: { slug: 'TAKEN' },
    });
  });

  it('omite fieldErrors vazios', () => {
    const exception = new AppException(HttpStatus.UNAUTHORIZED, ErrorCode.INVALID_CREDENTIALS, 'Invalid credentials', {});
    expect(filter.buildBody(exception, request)).toEqual({
      status: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid credentials',
    });
  });

  it.each([
    [new BadRequestException(), 400, 'VALIDATION_ERROR'],
    [new NotFoundException('Cannot GET /x'), 404, 'NOT_FOUND'],
    [new ConflictException(), 409, 'CONFLICT'],
    [new MethodNotAllowedException(), 405, 'BAD_REQUEST'],
  ])('deriva o code do status em exceções do Nest (%#)', (exception, status, code) => {
    expect(filter.buildBody(exception, request)).toMatchObject({ status, code });
  });

  it('erro de pipe do Nest vira VALIDATION_ERROR', async () => {
    const error = await new ParseUUIDPipe()
      .transform('abc', { type: 'param', data: 'id' })
      .catch((e: unknown) => e);
    expect(filter.buildBody(error, request)).toMatchObject({ status: 400, code: 'VALIDATION_ERROR' });
  });

  it('erro não tratado vira 500 com errorId, sem stack e com log', () => {
    const body = filter.buildBody(new Error('falha secreta do banco'), request);

    expect(body).toEqual({
      status: 500,
      code: 'INTERNAL_ERROR',
      message: 'Internal server error',
      errorId: expect.stringMatching(/^req_[0-9a-f]{10}$/),
    });
    expect(Logger.prototype.error).toHaveBeenCalledWith(
      expect.stringContaining(body.errorId as string),
      expect.stringContaining('falha secreta do banco'),
    );
  });

  it('erro exposto do body-parser mantém o status 4xx', () => {
    const tooLarge = Object.assign(new Error('request entity too large'), { status: 413, expose: true });
    expect(filter.buildBody(tooLarge, request)).toEqual({
      status: 413,
      code: 'BAD_REQUEST',
      message: 'request entity too large',
    });
  });

  it('erro com status 4xx que não é exposto vira 500', () => {
    const libraryError = Object.assign(new Error('upstream 404'), { status: 404 });
    expect(filter.buildBody(libraryError, request)).toMatchObject({ status: 500, code: 'INTERNAL_ERROR' });
  });

  it('não reescreve a resposta quando os headers já foram enviados', () => {
    const response = { headersSent: true, end: jest.fn(), status: jest.fn() };
    const host = {
      switchToHttp: () => ({ getRequest: () => request, getResponse: () => response }),
    };

    filter.catch(new Error('falha após redirect'), host as never);

    expect(response.end).toHaveBeenCalled();
    expect(response.status).not.toHaveBeenCalled();
  });
});
