import { describe, expect, it } from '@jest/globals';
import { EvalSvcApiError, toApiError } from '../src/client/errors.js';

describe('errors', () => {
  it('joins array messages and extracts code and field', () => {
    const err = toApiError(
      400,
      { message: ['bad name', 'bad model'], code: 'VALIDATION_ERROR', field: 'models' },
      'fallback',
    );
    expect(err).toBeInstanceOf(EvalSvcApiError);
    expect(err.name).toBe('EvalSvcApiError');
    expect(err.status).toBe(400);
    expect(err.message).toBe('bad name; bad model');
    expect(err.code).toBe('VALIDATION_ERROR');
    expect(err.field).toBe('models');
  });

  it('falls back safely on non-object, array, or empty bodies', () => {
    expect(toApiError(502, null, 'bad gateway')).toMatchObject({
      status: 502,
      message: 'bad gateway',
      code: 'UNKNOWN',
      field: null,
    });
    expect(toApiError(422, ['err'], 'unprocessable')).toMatchObject({
      status: 422,
      message: 'unprocessable',
      code: 'UNKNOWN',
      field: null,
    });
    expect(toApiError(500, { other: 1 }, 'internal error')).toMatchObject({
      status: 500,
      message: 'internal error',
      code: 'UNKNOWN',
      field: null,
    });
  });
});
