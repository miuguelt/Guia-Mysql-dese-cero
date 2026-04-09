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
    const result = validateQuery('SELECT * FROM test', userRes, 'SELECT * FROM test', expectedRes);
    expect(result.isSuccess).toBe(true);
  });

  it('should prevent keyword bypass via comments', () => {
    const userRes = [{ columns: ['id'], values: [[1]] }];
    const expectedRes = [{ columns: ['id'], values: [[1]] }];

    // User hides WHERE in a comment but doesn't actually use it
    const result = validateQuery(
      'SELECT * FROM test -- WHERE',
      userRes,
      'SELECT * FROM test WHERE id = 1',
      expectedRes
    );
    expect(result.isSuccess).toBe(false);
    expect(result.message).toContain('WHERE');
  });

  it('should fail if missing required JOIN', () => {
    const userRes = [{ columns: ['id'], values: [[1]] }];
    const expectedRes = [{ columns: ['id'], values: [[1]] }];
    const result = validateQuery('SELECT * FROM test', userRes, 'SELECT * FROM test JOIN other', expectedRes);
    expect(result.isSuccess).toBe(false);
    expect(result.message).toContain('JOIN');
  });

  it('should fail if missing required GROUP BY', () => {
    const userRes = [{ columns: ['id'], values: [[1]] }];
    const expectedRes = [{ columns: ['id'], values: [[1]] }];
    const result = validateQuery('SELECT * FROM test', userRes, 'SELECT * FROM test GROUP BY id', expectedRes);
    expect(result.isSuccess).toBe(false);
    expect(result.message).toContain('GROUP BY');
  });

  it('should fail if missing required subquery', () => {
    const userRes = [{ columns: ['id'], values: [[1]] }];
    const expectedRes = [{ columns: ['id'], values: [[1]] }];
    // Updated userQuery to include WHERE so it passes the WHERE check and fails on the subquery check
    const result = validateQuery('SELECT * FROM test WHERE id = 1', userRes, 'SELECT * FROM test WHERE id IN (SELECT id FROM other)', expectedRes);
    expect(result.isSuccess).toBe(false);
    expect(result.message).toContain('subconsulta');
  });
});
