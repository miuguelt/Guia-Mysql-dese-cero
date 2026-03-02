import { describe, it, expect } from 'vitest';
import { validateQuery } from '../validation';
import type { QueryResults } from '../../types';

describe('validateQuery', () => {
  const expectedResults: QueryResults[] = [{
    columns: ['id', 'nombre'],
    values: [[1, 'Ana']]
  }];

  it('debe devolver error si el usuario no tiene resultados', () => {
    const res = validateQuery('SELECT * FROM usuarios', null, 'SELECT * FROM usuarios', expectedResults);
    expect(res.isSuccess).toBe(false);
    expect(res.message).toContain('no devolvió resultados');
  });

  it('debe devolver error si falta WHERE', () => {
    const userQuery = 'SELECT * FROM usuarios';
    const expectedQuery = 'SELECT * FROM usuarios WHERE id = 1';

    // Simulate valid result lengths so it gets to keyword checking
    const res = validateQuery(userQuery, expectedResults, expectedQuery, expectedResults);

    expect(res.isSuccess).toBe(false);
    expect(res.message).toContain('cláusula WHERE');
  });

  it('debe detectar un número de filas incorrecto', () => {
    const userQuery = 'SELECT * FROM usuarios WHERE id = 1';
    const expectedQuery = 'SELECT * FROM usuarios WHERE id = 1';

    const userRes: QueryResults[] = [{
      columns: ['id', 'nombre'],
      values: [[1, 'Ana'], [2, 'Juan']] // 2 rows instead of 1
    }];

    const res = validateQuery(userQuery, userRes, expectedQuery, expectedResults);

    expect(res.isSuccess).toBe(false);
    expect(res.message).toContain('esperaban 1 filas, pero devolviste 2');
  });

  it('debe devolver éxito cuando todo coincide', () => {
    const userQuery = 'SELECT * FROM usuarios WHERE id = 1';
    const expectedQuery = 'SELECT * FROM usuarios WHERE id = 1';

    const userRes: QueryResults[] = [{
      columns: ['id', 'nombre'],
      values: [[1, 'Ana']]
    }];

    const res = validateQuery(userQuery, userRes, expectedQuery, expectedResults);

    expect(res.isSuccess).toBe(true);
  });
});
