import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  let result = '';
  let i = 0;
  let inString = false;
  let inBlockComment = false;
  let inLineComment = false;

  while (i < sql.length) {
    if (inString) {
      if (sql[i] === "'") {
        inString = false;
      }
      result += sql[i];
      i++;
      continue;
    }

    if (inBlockComment) {
      if (sql[i] === '*' && sql[i + 1] === '/') {
        inBlockComment = false;
        i += 2;
      } else {
        i++;
      }
      continue;
    }

    if (inLineComment) {
      if (sql[i] === '\n') {
        inLineComment = false;
        result += '\n';
      }
      i++;
      continue;
    }

    if (sql[i] === "'") {
      inString = true;
      result += sql[i];
      i++;
      continue;
    }

    if (sql[i] === '-' && sql[i + 1] === '-') {
      inLineComment = true;
      i += 2;
      continue;
    }

    if (sql[i] === '/' && sql[i + 1] === '*') {
      inBlockComment = true;
      i += 2;
      continue;
    }

    result += sql[i];
    i++;
  }

  return result;
}

const hasKeyword = (query: string, keyword: string) => {
  const regex = new RegExp(`\\b${keyword}\\b`, 'i');
  return regex.test(query);
};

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

  // Comparar columnas (del último resultado, por si hay múltiples queries)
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
