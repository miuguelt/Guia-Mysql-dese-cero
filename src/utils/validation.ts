import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  let result = '';
  let i = 0;
  const len = sql.length;
  let inString = false;
  let stringChar = '';

  while (i < len) {
    const char = sql[i];
    const nextChar = i + 1 < len ? sql[i + 1] : '';

    if (inString) {
      result += char;
      if (char === stringChar) {
        // Handle escaped quotes (e.g. '')
        if (nextChar === stringChar) {
          result += nextChar;
          i++;
        } else {
          inString = false;
        }
      }
      i++;
      continue;
    }

    if (char === "'" || char === '"') {
      inString = true;
      stringChar = char;
      result += char;
      i++;
      continue;
    }

    // Line comment
    if (char === '-' && nextChar === '-') {
      i += 2;
      while (i < len && sql[i] !== '\n') {
        i++;
      }
      continue;
    }

    // Block comment
    if (char === '/' && nextChar === '*') {
      i += 2;
      while (i < len && !(sql[i] === '*' && (i + 1 < len ? sql[i + 1] : '') === '/')) {
        i++;
      }
      i += 2; // skip */
      continue;
    }

    result += char;
    i++;
  }

  return result;
}

export function hasKeyword(sql: string, keyword: string): boolean {
  // Regex ensures we only match whole words (e.g. 'join' but not 'user_joins')
  const regex = new RegExp(`\\b${keyword.replace(/\s+/g, '\\s+')}\\b`, 'i');
  return regex.test(sql);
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

  const cleanUq = stripComments(userQuery);
  const cleanEq = stripComments(expectedQuery);

  // Normalizar las consultas para verificar estructura básica
  const uq = cleanUq.toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = cleanEq.toLowerCase().replace(/\s+/g, ' ').trim();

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
  // case insensitive check for (select
  if (eq.includes('(select') && !uq.includes('(select')) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
  }

  // Check last result set for SELECT validation
  const lastUserResult = userResults[userResults.length - 1];
  const lastExpectedResult = expectedResults[expectedResults.length - 1];

  if (!lastUserResult || !lastExpectedResult) {
     return { isSuccess: false, message: "La consulta no devolvió resultados válidos." };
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
