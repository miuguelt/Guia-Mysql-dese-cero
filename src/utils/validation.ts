import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  let result = '';
  let i = 0;
  let inString = false;
  let stringChar = '';

  while (i < sql.length) {
    const char = sql[i];
    const nextChar = sql[i + 1];

    if (!inString) {
      if (char === "'" || char === '"') {
        inString = true;
        stringChar = char;
        result += char;
        i++;
        continue;
      }

      if (char === '-' && nextChar === '-') {
        // Line comment
        i += 2;
        while (i < sql.length && sql[i] !== '\n') {
          i++;
        }
        continue;
      }

      if (char === '/' && nextChar === '*') {
        // Block comment
        i += 2;
        while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) {
          i++;
        }
        i += 2;
        continue;
      }
    } else {
      if (char === stringChar) {
        inString = false;
      }
    }

    result += char;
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

  const cleanUserQuery = stripComments(userQuery).toLowerCase().replace(/\s+/g, ' ').trim();
  const cleanExpectedQuery = expectedQuery.toLowerCase().replace(/\s+/g, ' ').trim();

  const hasKeyword = (query: string, keyword: string) => {
    return new RegExp(`\\b${keyword}\\b`).test(query);
  };

  // Validaciones de palabras clave por nivel/lección
  if (hasKeyword(cleanExpectedQuery, 'where') && !hasKeyword(cleanUserQuery, 'where')) {
    return { isSuccess: false, message: "Tu consulta debe incluir la cláusula WHERE." };
  }
  if (hasKeyword(cleanExpectedQuery, 'join') && !hasKeyword(cleanUserQuery, 'join')) {
    return { isSuccess: false, message: "Tu consulta debe incluir un JOIN." };
  }
  if (hasKeyword(cleanExpectedQuery, 'group by') && !cleanUserQuery.includes('group by')) {
    return { isSuccess: false, message: "Tu consulta debe incluir GROUP BY." };
  }
  if (cleanExpectedQuery.includes('(select') && !cleanUserQuery.includes('(select')) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
  }

  const userLastResult = userResults[userResults.length - 1];
  const expectedLastResult = expectedResults[expectedResults.length - 1];

  // Comparar columnas
  const uCols = userLastResult.columns;
  const eCols = expectedLastResult.columns;

  if (uCols.length !== eCols.length) {
    return { isSuccess: false, message: `Se esperaban ${eCols.length} columnas, pero devolviste ${uCols.length}.` };
  }

  // Comparar filas
  const uVals = userLastResult.values;
  const eVals = expectedLastResult.values;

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
