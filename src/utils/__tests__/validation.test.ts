import { describe, it, expect } from 'vitest';
import { stripComments, validateQuery } from '../validation';
import type { QueryResults } from '../../types';

describe('validation', () => {
  it('strips comments correctly', () => {
    const sql = "-- This is a comment\nSELECT * FROM users; /* block comment */";
    expect(stripComments(sql).trim()).toBe("SELECT * FROM users;");
  });

  it('validates keywords correctly', () => {
    const mockRes: QueryResults[] = [{ columns: ['id'], values: [[1]] }];
    // "where" keyword test
    const result1 = validateQuery("SELECT * FROM users", mockRes, "SELECT * FROM users WHERE id = 1", mockRes);
    expect(result1.isSuccess).toBe(false);
    expect(result1.message).toContain("WHERE");

    // Success test
    const result2 = validateQuery("SELECT * FROM users WHERE id = 1", mockRes, "SELECT * FROM users WHERE id = 1", mockRes);
    expect(result2.isSuccess).toBe(true);
  });
});
