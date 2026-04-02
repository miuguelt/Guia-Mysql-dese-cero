import { describe, it, expect } from 'vitest';
import { validateQuery } from '../validation';
import { type QueryResults } from '../../types';

describe('validateQuery', () => {
  const mockResults: QueryResults[] = [
    {
      columns: ['id', 'name'],
      values: [[1, 'Alice'], [2, 'Bob']]
    }
  ];

  it('should return error if user results are empty', () => {
    const result = validateQuery('SELECT * FROM users', null, 'SELECT * FROM users', mockResults);
    expect(result.isSuccess).toBe(false);
    expect(result.message).toContain('no devolvió resultados');
  });

  it('should return error if expected results are empty', () => {
    const result = validateQuery('SELECT * FROM users', mockResults, 'SELECT * FROM users', null);
    expect(result.isSuccess).toBe(false);
    expect(result.message).toContain('no hay resultados esperados');
  });

  it('should strip comments before validation', () => {
    // User tries to bypass WHERE check by putting it in a comment
    const userQuery = 'SELECT * FROM users -- WHERE id = 1';
    const expectedQuery = 'SELECT * FROM users WHERE id = 1';

    const result = validateQuery(userQuery, mockResults, expectedQuery, mockResults);
    expect(result.isSuccess).toBe(false);
    expect(result.message).toContain('incluir la cláusula WHERE');
  });

  it('should validate WHERE clause presence', () => {
    const userQuery = 'SELECT * FROM users';
    const expectedQuery = 'SELECT * FROM users WHERE age > 18';

    const result = validateQuery(userQuery, mockResults, expectedQuery, mockResults);
    expect(result.isSuccess).toBe(false);
    expect(result.message).toContain('incluir la cláusula WHERE');
  });

  it('should handle case insensitivity and whitespace', () => {
    const userQuery = '   sElEcT   *  FrOm users \n wHeRe age > 18   ';
    const expectedQuery = 'SELECT * FROM users WHERE age > 18';

    const result = validateQuery(userQuery, mockResults, expectedQuery, mockResults);
    expect(result.isSuccess).toBe(true);
  });

  it('should validate column count', () => {
    const userResults: QueryResults[] = [
      {
        columns: ['id'],
        values: [[1], [2]]
      }
    ];

    const result = validateQuery('SELECT id FROM users', userResults, 'SELECT id, name FROM users', mockResults);
    expect(result.isSuccess).toBe(false);
    expect(result.message).toContain('Se esperaban 2 columnas');
  });

  it('should validate row count', () => {
    const userResults: QueryResults[] = [
      {
        columns: ['id', 'name'],
        values: [[1, 'Alice']]
      }
    ];

    const result = validateQuery('SELECT * FROM users LIMIT 1', userResults, 'SELECT * FROM users', mockResults);
    expect(result.isSuccess).toBe(false);
    expect(result.message).toContain('Se esperaban 2 filas');
  });

  it('should validate data matches', () => {
    const userResults: QueryResults[] = [
      {
        columns: ['id', 'name'],
        values: [[1, 'Charlie'], [2, 'Bob']]
      }
    ];

    const result = validateQuery('SELECT * FROM users', userResults, 'SELECT * FROM users', mockResults);
    expect(result.isSuccess).toBe(false);
    expect(result.message).toContain('Los datos devueltos no coinciden');
  });

  it('should return success for exact matches', () => {
    const result = validateQuery('SELECT * FROM users', mockResults, 'SELECT * FROM users', mockResults);
    expect(result.isSuccess).toBe(true);
    expect(result.message).toContain('¡Correcto!');
  });
});
