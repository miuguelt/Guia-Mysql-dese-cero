import { describe, it, expect } from 'vitest';
import { validateQuery, stripComments } from '../validation';
import { type QueryResults } from '../../types';

describe('validation', () => {
  it('strips comments from sql', () => {
    const sql = `
      SELECT * FROM users; -- get all users
      /* some
         multiline
         comment */
      SELECT * FROM other;
    `;
    const stripped = stripComments(sql);
    expect(stripped).not.toContain('-- get all users');
    expect(stripped).not.toContain('multiline');
    expect(stripped).toContain('SELECT * FROM users;');
    expect(stripped).toContain('SELECT * FROM other;');
  });

  it('validates keywords correctly ignoring identifiers', () => {
    const userRes: QueryResults[] = [{ columns: ['id'], values: [[1]] }];
    const expectedRes: QueryResults[] = [{ columns: ['id'], values: [[1]] }];

    // User uses "join_user" but not "join" keyword, expected query uses "join"
    const expectedQuery = "SELECT * FROM users JOIN orders ON users.id = orders.user_id";
    const userQuery = "SELECT * FROM join_users";

    const res1 = validateQuery(userQuery, userRes, expectedQuery, expectedRes);
    expect(res1.isSuccess).toBe(false);
    expect(res1.message).toContain('incluir un JOIN');

    const userQuery2 = "SELECT * FROM a JOIN b ON a.id = b.id";
    const res2 = validateQuery(userQuery2, userRes, expectedQuery, expectedRes);
    expect(res2.isSuccess).toBe(true);
  });

  it('validates success based on the last result set', () => {
    const userRes: QueryResults[] = [
      { columns: ['dummy'], values: [['dummy']] },
      { columns: ['id'], values: [[1]] }
    ];
    const expectedRes: QueryResults[] = [
      { columns: ['id'], values: [[1]] }
    ];

    const res = validateQuery("SELECT 1; SELECT 1", userRes, "SELECT 1", expectedRes);
    expect(res.isSuccess).toBe(true);
  });
});
