import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  // Simplistic approach, fine for standard SQL validation requirements in this context
  let inString = false;
  let result = '';
  let i = 0;

  while (i < sql.length) {
    if (sql[i] === "'" && (i === 0 || sql[i - 1] !== '\\')) {
      inString = !inString;
    }

    if (!inString && sql[i] === '-' && sql[i + 1] === '-') {
      // Single line comment
      let nextNewLine = sql.indexOf('\n', i);
      if (nextNewLine === -1) nextNewLine = sql.length;
      i = nextNewLine;
      continue;
    }

    if (!inString && sql[i] === '/' && sql[i + 1] === '*') {
      // Multi-line comment
      let nextEnd = sql.indexOf('*/', i + 2);
      if (nextEnd === -1) nextEnd = sql.length;
      i = nextEnd + 2;
      continue;
    }

    result += sql[i];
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

  // Use the last query result set from user execution for validation
  // This allows users to write DDL/DML and evaluate a final SELECT
  const uResult = userResults[userResults.length - 1];
  const eResult = expectedResults[expectedResults.length - 1];

  if (!uResult || !eResult) {
     return { isSuccess: false, message: "No se pudieron obtener resultados para validar." };
  }

  // Normalizar las consultas para verificar estructura básica
  const uqClean = stripComments(userQuery).toLowerCase().replace(/\s+/g, ' ').trim();
  const eqClean = stripComments(expectedQuery).toLowerCase().replace(/\s+/g, ' ').trim();

  // Helper with word boundaries
  const hasKeyword = (query: string, keyword: string) => {
    return new RegExp(`\\b${keyword}\\b`).test(query);
  };

  // Validaciones de palabras clave por nivel/lección
  if (hasKeyword(eqClean, 'where') && !hasKeyword(uqClean, 'where')) {
    return { isSuccess: false, message: "Tu consulta debe incluir la cláusula WHERE." };
  }
  if (hasKeyword(eqClean, 'join') && !hasKeyword(uqClean, 'join')) {
    return { isSuccess: false, message: "Tu consulta debe incluir un JOIN." };
  }
  if (hasKeyword(eqClean, 'group by') && !hasKeyword(uqClean, 'group by')) {
    return { isSuccess: false, message: "Tu consulta debe incluir GROUP BY." };
  }
  if (eqClean.includes('(select') && !uqClean.includes('(select')) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
  }

  // Comparar columnas
  const uCols = uResult.columns;
  const eCols = eResult.columns;

  if (uCols.length !== eCols.length) {
    return { isSuccess: false, message: `Se esperaban ${eCols.length} columnas, pero devolviste ${uCols.length}.` };
  }

  // Comparar filas
  const uVals = uResult.values;
  const eVals = eResult.values;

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
