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
        // Skip single-line comment
        while (i < sql.length && sql[i] !== '\n') {
          i++;
        }
        continue;
      }

      if (char === '/' && nextChar === '*') {
        // Skip multi-line comment
        i += 2;
        while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) {
          i++;
        }
        i += 2; // skip */
        continue;
      }
    } else {
      if (char === stringChar) {
        // Check for escaped quote (e.g., '')
        if (nextChar === stringChar) {
          result += char + nextChar;
          i += 2;
          continue;
        } else {
          inString = false;
        }
      }
    }

    result += char;
    i++;
  }

  return result;
}

function hasKeyword(query: string, keyword: string): boolean {
  // Use word boundaries to ensure we don't match substrings (e.g. "where" inside "nowhere")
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

  // Strip comments before checking for keywords
  const cleanUserQuery = stripComments(userQuery);
  const cleanExpectedQuery = stripComments(expectedQuery);

  const uq = cleanUserQuery.toLowerCase();
  const eq = cleanExpectedQuery.toLowerCase();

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

  // Use the last result set for validation (handles cases where users write multiple statements)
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
