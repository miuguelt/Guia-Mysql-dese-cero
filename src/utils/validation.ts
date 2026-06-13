import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  let out = '';
  let i = 0;
  let inString = false;
  let stringChar = '';

  while (i < sql.length) {
    const char = sql[i];
    const nextChar = sql[i + 1] || '';

    if (inString) {
      out += char;
      if (char === stringChar && sql[i - 1] !== '\\') {
        inString = false;
      }
      i++;
      continue;
    }

    if (char === "'" || char === '"') {
      inString = true;
      stringChar = char;
      out += char;
      i++;
      continue;
    }

    if (char === '-' && nextChar === '-') {
      // Single line comment
      while (i < sql.length && sql[i] !== '\n') {
        i++;
      }
      continue;
    }

    if (char === '/' && nextChar === '*') {
      // Multi-line comment
      i += 2;
      while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) {
        i++;
      }
      i += 2; // Skip the closing */
      continue;
    }

    out += char;
    i++;
  }

  return out;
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
  const uq = stripComments(userQuery).toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = stripComments(expectedQuery).toLowerCase().replace(/\s+/g, ' ').trim();

  const hasKeyword = (query: string, keyword: string) => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'i');
    return regex.test(query);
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

  // Comparar columnas (del último resultado)
  const lastUserRes = userResults[userResults.length - 1];
  const lastExpectedRes = expectedResults[expectedResults.length - 1];

  const uCols = lastUserRes.columns;
  const eCols = lastExpectedRes.columns;

  if (uCols.length !== eCols.length) {
    return { isSuccess: false, message: `Se esperaban ${eCols.length} columnas, pero devolviste ${uCols.length}.` };
  }

  // Comparar filas
  const uVals = lastUserRes.values;
  const eVals = lastExpectedRes.values;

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
