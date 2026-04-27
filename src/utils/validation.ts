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
      } else if (char === '-' && nextChar === '-') {
        // Line comment
        i += 2;
        while (i < sql.length && sql[i] !== '\n') {
          i++;
        }
      } else if (char === '/' && nextChar === '*') {
        // Block comment
        i += 2;
        while (i < sql.length - 1 && !(sql[i] === '*' && sql[i + 1] === '/')) {
          i++;
        }
        i += 2; // Skip closing */
      } else {
        result += char;
        i++;
      }
    } else {
      if (char === stringChar) {
        // Handle escaped quotes (e.g., '')
        if (nextChar === stringChar) {
          result += char + nextChar;
          i += 2;
        } else {
          inString = false;
          result += char;
          i++;
        }
      } else {
        result += char;
        i++;
      }
    }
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

  // Normalizar las consultas para verificar estructura básica, quitando comentarios
  const uq = stripComments(userQuery).toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = stripComments(expectedQuery).toLowerCase().replace(/\s+/g, ' ').trim();

  // Validaciones de palabras clave por nivel/lección usando boundaries para evitar falsos positivos
  if (/\bwhere\b/.test(eq) && !/\bwhere\b/.test(uq)) {
    return { isSuccess: false, message: "Tu consulta debe incluir la cláusula WHERE." };
  }
  if (/\bjoin\b/.test(eq) && !/\bjoin\b/.test(uq)) {
    return { isSuccess: false, message: "Tu consulta debe incluir un JOIN." };
  }
  if (/\bgroup by\b/.test(eq) && !/\bgroup by\b/.test(uq)) {
    return { isSuccess: false, message: "Tu consulta debe incluir GROUP BY." };
  }
  if (/\(\s*select\b/.test(eq) && !/\(\s*select\b/.test(uq)) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
  }

  // Comparamos el último set de resultados en caso de que haya varias queries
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
