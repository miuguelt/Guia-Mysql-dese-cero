import { describe, it, expect } from 'vitest';
import { validateQuery, stripComments } from '../validation';
import { type QueryResults, type SqlValue } from '../../types';

describe('validation', () => {
  it('stripComments removes single and multi-line comments', () => {
    const query = `
      -- This is a comment
      SELECT * FROM table; /* Another comment */
      SELECT '-- not a comment --';
    `;
    const stripped = stripComments(query);
    expect(stripped).toContain('SELECT * FROM table;');
    expect(stripped).toContain("SELECT '-- not a comment --';");
    expect(stripped).not.toContain('This is a comment');
    expect(stripped).not.toContain('Another comment');
  });

  const baseResult: QueryResults[] = [{
    columns: ['id'],
    values: [[1 as SqlValue]]
  }];

  it('validates keywords with word boundaries correctly', () => {
    // Should fail because it needs WHERE, but the user has "somewhere"
    const userQuery1 = "SELECT * FROM somewhere";
    const expectedQuery1 = "SELECT * FROM somewhere WHERE id = 1";

    const res1 = validateQuery(userQuery1, baseResult, expectedQuery1, baseResult);
    expect(res1.isSuccess).toBe(false);
    expect(res1.message).toContain('WHERE');

    // Should pass because it actually has WHERE
    const userQuery2 = "SELECT * FROM somewhere WHERE id = 1";
    const res2 = validateQuery(userQuery2, baseResult, expectedQuery1, baseResult);
    expect(res2.isSuccess).toBe(true);
  });

  it('validates queries and checks last result set', () => {
    const userResults: QueryResults[] = [
      { columns: [], values: [] }, // CREATE TABLE
      { columns: ['id'], values: [[1 as SqlValue]] } // SELECT
    ];

    const expectedResults: QueryResults[] = [
      { columns: ['id'], values: [[1 as SqlValue]] }
    ];

    const res = validateQuery("SELECT id FROM table", userResults, "SELECT id FROM table", expectedResults);
    expect(res.isSuccess).toBe(true);
  });
});
