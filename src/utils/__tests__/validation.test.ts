import { validateQuery, stripComments } from '../validation';
import { describe, it, expect } from 'vitest';

describe('stripComments', () => {
  it('should remove single line comments', () => {
    expect(stripComments('SELECT * FROM test; -- comment')).toBe('SELECT * FROM test;');
  });

  it('should remove multi line comments', () => {
    expect(stripComments('SELECT * /* comment */ FROM test;')).toBe('SELECT *  FROM test;');
  });
});

describe('validateQuery', () => {
  it('should fail if user results are empty', () => {
    const result = validateQuery('SELECT *', null, 'SELECT *', [{ columns: ['id'], values: [[1]] }]);
    expect(result.isSuccess).toBe(false);
  });

  it('should pass if results and structure match', () => {
    const userRes = [{ columns: ['id'], values: [[1]] }];
    const expectedRes = [{ columns: ['id'], values: [[1]] }];
    const result = validateQuery('SELECT * FROM test', userRes, 'SELECT * FROM test', expectedRes);
    expect(result.isSuccess).toBe(true);
  });

  it('should use the last result set for validation', () => {
    const userRes = [{ columns: [], values: [] }, { columns: ['id'], values: [[1]] }];
    const expectedRes = [{ columns: ['id'], values: [[1]] }];
    const result = validateQuery('CREATE TABLE temp (id int); SELECT * FROM temp;', userRes, 'SELECT * FROM temp;', expectedRes);
    expect(result.isSuccess).toBe(true);
  });

  it('should fail if keyword is missing', () => {
    const userRes = [{ columns: ['id'], values: [[1]] }];
    const expectedRes = [{ columns: ['id'], values: [[1]] }];
    const result = validateQuery('SELECT * FROM test', userRes, 'SELECT * FROM test WHERE id = 1', expectedRes);
    expect(result.isSuccess).toBe(false);
    expect(result.message).toBe("Tu consulta debe incluir la cláusula WHERE.");
  });
});
