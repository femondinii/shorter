import { IsString, Matches, MinLength } from 'class-validator';
import { AppException } from '../errors/app.exception';
import { FieldErrorCode } from '../errors/error-codes';
import { createValidationPipe } from './validation.pipe';

class ExampleDto {
  @IsString()
  @MinLength(3)
  name: string;

  @Matches(/^(?!api$)/, { context: { code: FieldErrorCode.RESERVED } })
  slug: string;
}

describe('createValidationPipe', () => {
  const pipe = createValidationPipe();
  const metadata = { type: 'body' as const, metatype: ExampleDto };

  async function fieldErrorsFor(value: object) {
    const error = await pipe.transform(value, metadata).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AppException);
    return error as AppException;
  }

  it('marca INVALID nos campos sem código específico', async () => {
    const error = await fieldErrorsFor({ name: 'ab', slug: 'promo' });
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.getStatus()).toBe(400);
    expect(error.fieldErrors).toEqual({ name: 'INVALID' });
  });

  it('usa o código informado no context do validador', async () => {
    const error = await fieldErrorsFor({ name: 'abc', slug: 'api' });
    expect(error.fieldErrors).toEqual({ slug: 'RESERVED' });
  });

  it('aceita dados válidos', async () => {
    await expect(pipe.transform({ name: 'abc', slug: 'promo' }, metadata)).resolves.toBeInstanceOf(ExampleDto);
  });
});
