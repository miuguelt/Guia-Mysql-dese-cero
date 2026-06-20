import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  let result = '';
  let i = 0;
  let inString = false;

  while (i < sql.length) {
    if (sql[i] === "'" && (i === 0 || sql[i - 1] !== '\\')) {
      inString = !inString;
      result += sql[i];
      i++;
      continue;
    }

    if (!inString) {
      if (sql[i] === '-' && sql[i + 1] === '-') {
        while (i < sql.length && sql[i] !== '\n') {
          i++;
        }
        continue;
      }
      if (sql[i] === '/' && sql[i + 1] === '*') {
        i += 2;
        while (i < sql.length - 1 && !(sql[i] === '*' && sql[i + 1] === '/')) {
          i++;
        }
        i += 2;
        continue;
      }
    }

    result += sql[i];
    i++;
  }
  return result;
}

function hasKeyword(query: string, keyword: string): boolean {
  // Use regex with word boundaries to ensure we match the whole word
  // Replace spaces in keyword with \s+ to match multiple spaces
  const regexStr = '\\b' + keyword.replace(/\s+/g, '\\s+') + '\\b';
  const regex = new RegExp(regexStr, 'i');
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

  // Normalizar las consultas
  const uqClean = stripComments(userQuery).toLowerCase().replace(/\s+/g, ' ').trim();
  const eqClean = stripComments(expectedQuery).toLowerCase().replace(/\s+/g, ' ').trim();

  // Validaciones de palabras clave usando \b para no fallar con "user_joins" por ejemplo
  if (hasKeyword(eqClean, 'where') && !hasKeyword(uqClean, 'where')) {
    return { isSuccess: false, message: "Tu consulta debe incluir la cláusula WHERE." };
  }
  if (hasKeyword(eqClean, 'join') && !hasKeyword(uqClean, 'join')) {
    return { isSuccess: false, message: "Tu consulta debe incluir un JOIN." };
  }
  if (hasKeyword(eqClean, 'group by') && !hasKeyword(uqClean, 'group by')) {
    return { isSuccess: false, message: "Tu consulta debe incluir GROUP BY." };
  }
  // Subqueries usually look like (select
  if (eqClean.includes('(select') && !uqClean.includes('(select')) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
  }

  // Use the last result set for validation (e.g. if the user runs DDL then SELECT)
  const lastUserResult = userResults[userResults.length - 1];
  const lastExpectedResult = expectedResults[expectedResults.length - 1];

  const uCols = lastUserResult.columns;
  const eCols = lastExpectedResult.columns;

  if (uCols.length !== eCols.length) {
    return { isSuccess: false, message: `Se esperaban ${eCols.length} columnas, pero devolviste ${uCols.length}.` };
  }

  const uVals = lastUserResult.values;
  const eVals = lastExpectedResult.values;

  if (uVals.length !== eVals.length) {
    return { isSuccess: false, message: `Se esperaban ${eVals.length} filas, pero devolviste ${uVals.length}.` };
  }

  for (let i = 0; i < eVals.length; i++) {
    for (let j = 0; j < eVals[i].length; j++) {
      if (String(uVals[i][j]) !== String(eVals[i][j])) {
        return { isSuccess: false, message: `Los datos devueltos no coinciden con los esperados en la fila ${i + 1}.` };
      }
    }
  }

  return { isSuccess: true, message: "¡Correcto! Has completado el reto." };
}
