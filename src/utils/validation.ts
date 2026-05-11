import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  let result = '';
  let i = 0;
  let inString = false;
  let inBlockComment = false;
  let inLineComment = false;

  while (i < sql.length) {
    if (inString) {
      result += sql[i];
      if (sql[i] === "'") {
        inString = false;
      }
      i++;
    } else if (inBlockComment) {
      if (sql[i] === '*' && sql[i + 1] === '/') {
        inBlockComment = false;
        i += 2;
      } else {
        i++;
      }
    } else if (inLineComment) {
      if (sql[i] === '\n') {
        inLineComment = false;
        result += '\n';
      }
      i++;
    } else {
      if (sql[i] === "'") {
        inString = true;
        result += sql[i];
        i++;
      } else if (sql[i] === '-' && sql[i + 1] === '-') {
        inLineComment = true;
        i += 2;
      } else if (sql[i] === '/' && sql[i + 1] === '*') {
        inBlockComment = true;
        i += 2;
      } else {
        result += sql[i];
        i++;
      }
    }
  }

  return result;
}

function hasKeyword(query: string, keyword: string): boolean {
  // Use regex to find the keyword as a whole word to prevent partial matches
  // E.g., 'where' should not match 'somewhere'
  const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // For standard keywords, ensure word boundaries
  const regex = new RegExp(`\\b${escapedKeyword}\\b`, 'i');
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
  const uqClean = stripComments(userQuery).toLowerCase().replace(/\s+/g, ' ').trim();
  const eqClean = stripComments(expectedQuery).toLowerCase().replace(/\s+/g, ' ').trim();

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
  // '(select' is special, we don't use word boundary for the parenthesis
  if (eqClean.includes('(select') && !uqClean.includes('(select')) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
  }

  // DDL / TCL queries may return an empty array if there is no select at the end.
  // The system relies on comparing the last result set.
  const lastUserRes = userResults[userResults.length - 1];
  const lastExpRes = expectedResults[expectedResults.length - 1];

  if (!lastUserRes || !lastExpRes) {
    return { isSuccess: false, message: "No se encontraron los resultados esperados para comparar." };
  }

  // Comparar columnas
  const uCols = lastUserRes.columns;
  const eCols = lastExpRes.columns;

  if (uCols.length !== eCols.length) {
    return { isSuccess: false, message: `Se esperaban ${eCols.length} columnas, pero devolviste ${uCols.length}.` };
  }

  // Comparar filas
  const uVals = lastUserRes.values;
  const eVals = lastExpRes.values;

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
