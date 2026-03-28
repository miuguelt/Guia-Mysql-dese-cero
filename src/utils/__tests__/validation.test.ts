import { describe, it, expect } from 'vitest';
import { validateQuery } from '../validation';
import type { QueryResults } from '../../types';

describe('validateQuery', () => {
  const dummyResults: QueryResults[] = [
    {
      columns: ['id'],
      values: [[1], [2]],
    },
  ];

  it('should pass for identical valid query and results', () => {
    const res = validateQuery(
      'SELECT * FROM users;',
      dummyResults,
      'SELECT * FROM users;',
      dummyResults
    );
    expect(res.isSuccess).toBe(true);
  });

  it('should return error if WHERE clause is missing', () => {
    const res = validateQuery(
      'SELECT * FROM users;',
      dummyResults,
      'SELECT * FROM users WHERE id > 1;',
      dummyResults
    );
    expect(res.isSuccess).toBe(false);
    expect(res.message).toMatch(/WHERE/i);
  });

  it('should ignore SQL comments in validation', () => {
    // A user puts the required WHERE clause in a comment to trick the validator
    const res = validateQuery(
      'SELECT * FROM users; -- WHERE true',
      dummyResults,
      'SELECT * FROM users WHERE id > 1;',
      dummyResults
    );
    expect(res.isSuccess).toBe(false);
    expect(res.message).toMatch(/WHERE/i);

    // Multi-line comment
    const res2 = validateQuery(
      'SELECT * FROM users; /* WHERE true */',
      dummyResults,
      'SELECT * FROM users WHERE id > 1;',
      dummyResults
    );
    expect(res2.isSuccess).toBe(false);
    expect(res2.message).toMatch(/WHERE/i);
  });

  it('should handle whitespace and case differences correctly', () => {
    const userQuery = '   select    * \nfrom \n users   WHERE id = 1   ';
    const expectedQuery = 'SELECT * FROM users WHERE id = 1';

    const res = validateQuery(
      userQuery,
      dummyResults,
      expectedQuery,
      dummyResults
    );
    expect(res.isSuccess).toBe(true);
  });

  it('should validate subquery presence', () => {
    const res = validateQuery(
      'SELECT * FROM users WHERE id = 1;',
      dummyResults,
      'SELECT * FROM users WHERE id = (SELECT id FROM x);',
      dummyResults
    );
    expect(res.isSuccess).toBe(false);
    expect(res.message).toMatch(/subconsulta/i);
  });

});
