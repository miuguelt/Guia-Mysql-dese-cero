import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  let result = '';
  let inString = false;
  let stringChar = '';
  let i = 0;

  while (i < sql.length) {
    const char = sql[i];

    if (inString) {
      result += char;
      if (char === stringChar) {
        // Handle escaped quotes (e.g. '')
        if (i + 1 < sql.length && sql[i + 1] === stringChar) {
          result += sql[i + 1];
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

    if (char === '-' && sql[i + 1] === '-') {
      let nextLine = sql.indexOf('\n', i);
      if (nextLine === -1) break;
      i = nextLine;
      continue;
    }

    if (char === '/' && sql[i + 1] === '*') {
      let endComment = sql.indexOf('*/', i + 2);
      if (endComment === -1) break;
      i = endComment + 2;
      continue;
    }

    result += char;
    i++;
  }

  return result;
}

function hasKeyword(query: string, keyword: string): boolean {
  if (keyword.includes('(')) {
    // For things like (select, boundary checks might fail due to parentheses
    return query.includes(keyword);
  }
  const regex = new RegExp(`\\b${keyword}\\b`);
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

  // Normalizar las consultas para verificar estructura básica (strip comments primero)
  const cleanUserQuery = stripComments(userQuery);
  const cleanExpectedQuery = stripComments(expectedQuery);

  const uq = cleanUserQuery.toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = cleanExpectedQuery.toLowerCase().replace(/\s+/g, ' ').trim();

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

  // Usar el último conjunto de resultados (soporta lecciones con múltiples queries)
  const finalUserResult = userResults[userResults.length - 1];
  const finalExpectedResult = expectedResults[expectedResults.length - 1];

  // Comparar columnas
  const uCols = finalUserResult.columns;
  const eCols = finalExpectedResult.columns;

  if (uCols.length !== eCols.length) {
    return { isSuccess: false, message: `Se esperaban ${eCols.length} columnas, pero devolviste ${uCols.length}.` };
  }

  // Comparar filas
  const uVals = finalUserResult.values;
  const eVals = finalExpectedResult.values;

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
