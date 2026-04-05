import { describe, it, expect } from 'vitest';
import { validateQuery } from '../validation';
import type { QueryResults } from '../../types';

describe('validateQuery', () => {
  const dummyResults: QueryResults[] = [
    {
      columns: ['id'],
      values: [[1]]
    }
  ];

  it('validates successful query', () => {
    const result = validateQuery('SELECT * FROM users', dummyResults, 'SELECT * FROM users', dummyResults);
    expect(result.isSuccess).toBe(true);
  });

  it('strips comments to prevent bypass', () => {
    // User tries to cheat by putting "WHERE" in a comment
    const result = validateQuery('SELECT * FROM users -- WHERE', dummyResults, 'SELECT * FROM users WHERE id = 1', dummyResults);
    expect(result.isSuccess).toBe(false);
    expect(result.message).toContain('WHERE');
  });

  it('checks for HAVING', () => {
    const result = validateQuery('SELECT id FROM users GROUP BY id', dummyResults, 'SELECT id FROM users GROUP BY id HAVING count(id) > 1', dummyResults);
    expect(result.isSuccess).toBe(false);
    expect(result.message).toContain('HAVING');
  });

  it('returns error if result lengths mismatch', () => {
    const wrongResults: QueryResults[] = [{ columns: ['id', 'name'], values: [[1, 'a']] }];
    const result = validateQuery('SELECT * FROM users', wrongResults, 'SELECT id FROM users', dummyResults);
    expect(result.isSuccess).toBe(false);
  });
});