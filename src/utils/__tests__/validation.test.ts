import { describe, it, expect } from 'vitest';
import { validateQuery, stripComments } from '../validation';
import { type QueryResults } from '../../types';

describe('Validation Utilities', () => {
  describe('stripComments', () => {
    it('removes inline comments', () => {
      const sql = "SELECT * FROM users; -- This is a comment\nSELECT 1;";
      expect(stripComments(sql)).toBe("SELECT * FROM users; \nSELECT 1;");
    });

    it('removes multi-line comments', () => {
      const sql = "SELECT * /* ignore this */ FROM users;";
      expect(stripComments(sql)).toBe("SELECT *  FROM users;");
    });

    it('preserves comments inside strings', () => {
      const sql = "SELECT '-- not a comment' FROM users;";
      expect(stripComments(sql)).toBe("SELECT '-- not a comment' FROM users;");
    });

    it('handles escaped quotes inside strings', () => {
      const sql = "SELECT '''-- still not a comment''' FROM users;";
      expect(stripComments(sql)).toBe("SELECT '''-- still not a comment''' FROM users;");
    });
  });

  describe('validateQuery', () => {
    const mockResults: QueryResults[] = [{
      columns: ['id'],
      values: [[1]]
    }];

    it('returns error if no user results', () => {
      const result = validateQuery('SELECT *', null, 'SELECT *', mockResults);
      expect(result.isSuccess).toBe(false);
      expect(result.message).toContain('no devolvió resultados');
    });

    it('validates structural keywords properly using word boundaries', () => {
      // User query doesn't have JOIN, but has it as part of an identifier
      const userQ = "SELECT * FROM user_joins;";
      const expQ = "SELECT * FROM users JOIN orders;";

      const result = validateQuery(userQ, mockResults, expQ, mockResults);
      expect(result.isSuccess).toBe(false);
      expect(result.message).toContain('incluir un JOIN');
    });

    it('succeeds when everything matches', () => {
      const result = validateQuery('SELECT id FROM users;', mockResults, 'select id from users;', mockResults);
      expect(result.isSuccess).toBe(true);
    });

    it('validates using the last result set', () => {
      const multipleUserResults: QueryResults[] = [
        { columns: ['wrong'], values: [[0]] },
        { columns: ['id'], values: [[1]] }
      ];
      const result = validateQuery('SELECT 0; SELECT 1;', multipleUserResults, 'SELECT 1;', mockResults);
      expect(result.isSuccess).toBe(true);
    });
  });
});
