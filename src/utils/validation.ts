import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  let result = '';
  let i = 0;
  let inString = false;
  let stringChar = '';

  while (i < sql.length) {
    if (!inString) {
      if (sql[i] === "'" || sql[i] === '"') {
        inString = true;
        stringChar = sql[i];
        result += sql[i];
        i++;
        continue;
      }
      if (sql[i] === '-' && sql[i + 1] === '-') {
        while (i < sql.length && sql[i] !== '\n') {
          i++;
        }
        continue;
      }
      if (sql[i] === '/' && sql[i + 1] === '*') {
        i += 2;
        while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) {
          i++;
        }
        i += 2;
        continue;
      }
    } else {
      if (sql[i] === stringChar) {
        if (i + 1 < sql.length && sql[i + 1] === stringChar) {
          result += stringChar + stringChar;
          i += 2;
          continue;
        }
        inString = false;
      }
    }
    result += sql[i];
    i++;
  }
  return result;
}

export function validateQuery(
  userQuery: string,
  userResults: QueryResults[] | null,
  expectedQuery: string,
  expectedResults: QueryResults[] | null
): { isSuccess: boolean; message: string } {

  if (!userResults || userResults.length === 0) {
    return { isSuccess: false, message: "La consulta no devolvió resultados o hay un error de sintaxis." };
  }

  if (!expectedResults || expectedResults.length === 0) {
    return { isSuccess: false, message: "Error interno: no hay resultados esperados." };
  }

  const cleanUserQuery = stripComments(userQuery);
  const cleanExpectedQuery = stripComments(expectedQuery);

  // Normalizar las consultas para verificar estructura básica
  const uq = cleanUserQuery.toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = cleanExpectedQuery.toLowerCase().replace(/\s+/g, ' ').trim();

  const hasKeyword = (query: string, keyword: string) => {
    return new RegExp(`\\b${keyword}\\b`, 'i').test(query);
  };

  // Validaciones de palabras clave por nivel/lección
  if (hasKeyword(eq, 'where') && !hasKeyword(uq, 'where')) {
    return { isSuccess: false, message: "Tu consulta debe incluir la cláusula WHERE." };
  }
  if (hasKeyword(eq, 'join') && !hasKeyword(uq, 'join')) {
    return { isSuccess: false, message: "Tu consulta debe incluir un JOIN." };
  }
  if (hasKeyword(eq, 'group by') && !hasKeyword(uq, 'group by')) {
    return { isSuccess: false, message: "Tu consulta debe incluir GROUP BY." };
  }
  if (eq.includes('(select') && !uq.includes('(select')) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
  }

  // Evaluar éxito basado en el último result set para DDL + SELECT
  const uRes = userResults[userResults.length - 1];
  const eRes = expectedResults[expectedResults.length - 1];

  // Comparar columnas
  const uCols = uRes.columns;
  const eCols = eRes.columns;

  if (uCols.length !== eCols.length) {
    return { isSuccess: false, message: `Se esperaban ${eCols.length} columnas, pero devolviste ${uCols.length}.` };
  }

  // Comparar filas
  const uVals = uRes.values;
  const eVals = eRes.values;

  if (uVals.length !== eVals.length) {
    return { isSuccess: false, message: `Se esperaban ${eVals.length} filas, pero devolviste ${uVals.length}.` };
  }

  // Comparar datos
  for (let i = 0; i < eVals.length; i++) {
    for (let j = 0; j < eVals[i].length; j++) {
      if (String(uVals[i][j]) !== String(eVals[i][j])) {
        return { isSuccess: false, message: `Los datos devueltos no coinciden con los esperados en la fila ${i + 1}.` };
      }
    }
  }

  return { isSuccess: true, message: "¡Correcto! Has completado el reto." };
}
