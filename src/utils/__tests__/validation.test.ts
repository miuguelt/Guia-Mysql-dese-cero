import { describe, it, expect } from 'vitest';
import { stripComments, hasKeyword, validateQuery } from '../validation';
import type { QueryResults } from '../../types';

describe('Validation Utils', () => {
  describe('stripComments', () => {
    it('removes single line comments', () => {
      expect(stripComments('SELECT * FROM users; -- this is a comment\nSELECT 1;')).toBe('SELECT * FROM users; \nSELECT 1;');
    });

    it('removes block comments', () => {
      expect(stripComments('SELECT /* block comment */ * FROM users;')).toBe('SELECT  * FROM users;');
    });

    it('ignores comments inside string literals', () => {
      expect(stripComments("SELECT '-- not a comment' FROM users;")).toBe("SELECT '-- not a comment' FROM users;");
      expect(stripComments("SELECT '/* not a comment */' FROM users;")).toBe("SELECT '/* not a comment */' FROM users;");
    });
  });

  describe('hasKeyword', () => {
    it('finds keywords as whole words', () => {
      expect(hasKeyword('SELECT * FROM users WHERE id = 1', 'where')).toBe(true);
      expect(hasKeyword('SELECT * FROM users JOIN posts ON users.id = posts.user_id', 'join')).toBe(true);
      expect(hasKeyword('SELECT count(*) FROM users GROUP BY id', 'group by')).toBe(true);
    });

    it('ignores keywords when they are parts of identifiers', () => {
      expect(hasKeyword('SELECT * FROM somewhere', 'where')).toBe(false);
      expect(hasKeyword('SELECT * FROM user_joins', 'join')).toBe(false);
      expect(hasKeyword('SELECT mygroup_by_col FROM users', 'group by')).toBe(false);
    });

    it('finds subqueries case-insensitively', () => {
      expect(hasKeyword('SELECT * FROM users WHERE id IN (SELECT user_id FROM posts)', '(select')).toBe(true);
      expect(hasKeyword('SELECT * FROM users WHERE id IN (SELECT user_id FROM posts)', '(select')).toBe(true);
      expect(hasKeyword('SELECT * FROM users', '(select')).toBe(false);
    });
  });

  describe('validateQuery', () => {
    const mockResults: QueryResults[] = [{ columns: ['id'], values: [[1]] }];

    it('validates correctly when expected and user results match', () => {
      const res = validateQuery('SELECT id FROM users;', mockResults, 'SELECT id FROM users;', mockResults);
      expect(res.isSuccess).toBe(true);
    });

    it('returns error when user query misses required keyword', () => {
      const res = validateQuery('SELECT id FROM users;', mockResults, 'SELECT id FROM users WHERE id = 1;', mockResults);
      expect(res.isSuccess).toBe(false);
      expect(res.message).toContain('cláusula WHERE');
    });

    it('uses the last result set for validation', () => {
      const userRes: QueryResults[] = [
        { columns: ['dummy'], values: [['dummy']] },
        { columns: ['id'], values: [[1]] }
      ];
      const expectedRes: QueryResults[] = [
        { columns: ['id'], values: [[1]] }
      ];
      const res = validateQuery('SELECT "dummy"; SELECT id FROM users;', userRes, 'SELECT id FROM users;', expectedRes);
      expect(res.isSuccess).toBe(true);
    });
  });
});
