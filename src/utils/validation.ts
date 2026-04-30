import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  // A simple comment stripper that handles -- and /* */
  // It handles quotes correctly to avoid stripping comments inside strings
  let result = '';
  let inString = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];
    const nextChar = sql[i + 1];

    if (inString) {
      result += char;
      if (char === "'") {
        // Handle escaped quotes ''
        if (nextChar === "'") {
          result += nextChar;
          i++;
        } else {
          inString = false;
        }
      }
    } else if (inLineComment) {
      if (char === '\n') {
        inLineComment = false;
        result += char;
      }
    } else if (inBlockComment) {
      if (char === '*' && nextChar === '/') {
        inBlockComment = false;
        i++; // Skip '/'
      }
    } else {
      if (char === "'") {
        inString = true;
        result += char;
      } else if (char === '-' && nextChar === '-') {
        inLineComment = true;
        i++; // Skip second '-'
      } else if (char === '/' && nextChar === '*') {
        inBlockComment = true;
        i++; // Skip '*'
      } else {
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
  const cleanedUserQuery = stripComments(userQuery);
  const uq = cleanedUserQuery.toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = expectedQuery.toLowerCase().replace(/\s+/g, ' ').trim();

  // Validaciones de palabras clave por nivel/lección usando word boundaries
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

  // Use the last result set from the results array (relevant for multiple statements / DDL)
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
