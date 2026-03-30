import { validateQuery, isSafeQuery } from '../validation';
import { describe, it, expect } from 'vitest';

describe('isSafeQuery', () => {
  it('should strip single-line comments', () => {
    expect(isSafeQuery('SELECT * FROM users -- comment')).toBe('SELECT * FROM users ');
  });

  it('should strip multi-line comments', () => {
    expect(isSafeQuery('SELECT * /* comment \n more */ FROM users')).toBe('SELECT *  FROM users');
  });
});

describe('validateQuery', () => {
  it('should fail if user results are empty', () => {
    const result = validateQuery('SELECT *', null, 'SELECT *', [{ columns: ['id'], values: [[1]] }]);
    expect(result.isSuccess).toBe(false);
  });

  it('should always pass in Free Explorer mode even with empty results', () => {
    const result = validateQuery('CREATE TABLE foo(id int)', null, '', null, true);
    expect(result.isSuccess).toBe(true);
  });

  it('should pass if results and structure match', () => {
    const userRes = [{ columns: ['id'], values: [[1]] }];
    const expectedRes = [{ columns: ['id'], values: [[1]] }];
    const result = validateQuery('SELECT * FROM test', userRes, 'SELECT * FROM test', expectedRes);
    expect(result.isSuccess).toBe(true);
  });
});
