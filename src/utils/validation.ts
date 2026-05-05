import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  // Remove block comments /* ... */ and line comments -- ...
  let inString = false;
  let stringChar = '';
  let inBlockComment = false;
  let inLineComment = false;
  let result = '';

  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];
    const nextChar = sql[i + 1];

    if (!inString && !inBlockComment && !inLineComment) {
      if (char === "'" || char === '"') {
        inString = true;
        stringChar = char;
        result += char;
      } else if (char === '/' && nextChar === '*') {
        inBlockComment = true;
        i++; // Skip '*'
      } else if (char === '-' && nextChar === '-') {
        inLineComment = true;
        i++; // Skip '-'
      } else {
        result += char;
      }
    } else if (inString) {
      if (char === stringChar) {
        inString = false;
      }
      result += char;
    } else if (inBlockComment) {
      if (char === '*' && nextChar === '/') {
        inBlockComment = false;
        i++; // Skip '/'
      }
    } else if (inLineComment) {
      if (char === '\n') {
        inLineComment = false;
        result += char;
      }
    }
  }

  return result;
}

function hasKeyword(query: string, keyword: string): boolean {
  const regex = new RegExp(`\\b${keyword}\\b`, 'i');
  return regex.test(query);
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

  // Normalizar las consultas para verificar estructura básica
  const strippedUserQuery = stripComments(userQuery);
  const uq = strippedUserQuery.toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = expectedQuery.toLowerCase().replace(/\s+/g, ' ').trim();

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

  // We should evaluate the last result set for both
  if (userResults.length === 0) {
    return { isSuccess: false, message: "La consulta no devolvió resultados." };
  }
  if (expectedResults.length === 0) {
    return { isSuccess: false, message: "Error interno: no hay resultados esperados." };
  }
  const lastUserResult = userResults[userResults.length - 1];
  const lastExpectedResult = expectedResults[expectedResults.length - 1];

  // Comparar columnas
  const uCols = lastUserResult.columns;
  const eCols = lastExpectedResult.columns;

  if (uCols.length !== eCols.length) {
    return { isSuccess: false, message: `Se esperaban ${eCols.length} columnas, pero devolviste ${uCols.length}.` };
  }

  // Comparar filas
  const uVals = lastUserResult.values;
  const eVals = lastExpectedResult.values;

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
