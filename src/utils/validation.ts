import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  // Strip single-line comments (-- ...) and multi-line comments (/* ... */)
  // while attempting to not strip them if they are inside string literals.

  let result = '';
  let i = 0;
  let inString = false;
  let inSingleLineComment = false;
  let inMultiLineComment = false;

  while (i < sql.length) {
    const char = sql[i];
    const nextChar = sql[i + 1];

    if (inString) {
      result += char;
      if (char === "'") {
        inString = false;
      }
      i++;
      continue;
    }

    if (inSingleLineComment) {
      if (char === '\n') {
        inSingleLineComment = false;
        result += char;
      }
      i++;
      continue;
    }

    if (inMultiLineComment) {
      if (char === '*' && nextChar === '/') {
        inMultiLineComment = false;
        i += 2;
      } else {
        i++;
      }
      continue;
    }

    // Not in string or comment
    if (char === "'") {
      inString = true;
      result += char;
      i++;
    } else if (char === '-' && nextChar === '-') {
      inSingleLineComment = true;
      i += 2;
    } else if (char === '/' && nextChar === '*') {
      inMultiLineComment = true;
      i += 2;
    } else {
      result += char;
      i++;
    }
  }

  return result;
}

function hasKeyword(query: string, keyword: string): boolean {
  // Use regex with word boundaries to ensure we don't match substrings in identifiers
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

  // Use the last result set for validation (handles multiple statements)
  const lastUserResult = userResults[userResults.length - 1];
  const lastExpectedResult = expectedResults[expectedResults.length - 1];

  // Normalizar las consultas para verificar estructura básica
  const uq = stripComments(userQuery).toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = stripComments(expectedQuery).toLowerCase().replace(/\s+/g, ' ').trim();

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
