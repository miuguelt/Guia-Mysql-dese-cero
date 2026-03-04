import { validateQuery } from '../validation';
import { describe, it, expect } from 'vitest';

describe('validateQuery', () => {
  it('should fail if user results are empty', () => {
    const result = validateQuery('SELECT *', null, 'SELECT *', [{ columns: ['id'], values: [[1]] }]);
    expect(result.isSuccess).toBe(false);
  });

  it('should pass if results and structure match', () => {
    const userRes = [{ columns: ['id'], values: [[1]] }];
    const expectedRes = [{ columns: ['id'], values: [[1]] }];
    const result = validateQuery('SELECT * FROM test;', userRes, 'SELECT * FROM test;', expectedRes);
    expect(result.isSuccess).toBe(true);
  });
});
