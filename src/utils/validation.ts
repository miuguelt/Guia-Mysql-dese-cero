import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  return sql
    .replace(/--.*$/gm, '') // single-line comments
    .replace(/\/\*[\s\S]*?\*\//g, '') // multi-line comments
    .trim();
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

  const uqClean = stripComments(userQuery).toLowerCase().replace(/\s+/g, ' ');
  const eqClean = stripComments(expectedQuery).toLowerCase().replace(/\s+/g, ' ');

  // Validaciones de palabras clave usando word boundaries para evitar falsos positivos
  if (hasKeyword(eqClean, 'where') && !hasKeyword(uqClean, 'where')) {
    return { isSuccess: false, message: "Tu consulta debe incluir la cláusula WHERE." };
  }
  if (hasKeyword(eqClean, 'join') && !hasKeyword(uqClean, 'join')) {
    return { isSuccess: false, message: "Tu consulta debe incluir un JOIN." };
  }
  if (hasKeyword(eqClean, 'group by') && !hasKeyword(uqClean, 'group by')) {
    return { isSuccess: false, message: "Tu consulta debe incluir GROUP BY." };
  }
  // Subquery check (case-insensitive done by toLowerCase on clean strings)
  if (eqClean.includes('(select') && !uqClean.includes('(select')) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
  }

  // Comprobar contra el último resultado retornado (por si hubo múltiples queries)
  const finalUserRes = userResults[userResults.length - 1];
  const finalExpRes = expectedResults[expectedResults.length - 1];

  // Comparar columnas
  const uCols = finalUserRes.columns;
  const eCols = finalExpRes.columns;

  if (uCols.length !== eCols.length) {
    return { isSuccess: false, message: `Se esperaban ${eCols.length} columnas, pero devolviste ${uCols.length}.` };
  }

  // Comparar filas
  const uVals = finalUserRes.values;
  const eVals = finalExpRes.values;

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
