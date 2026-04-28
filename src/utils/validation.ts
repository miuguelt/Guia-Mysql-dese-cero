import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  // Simplistic way to strip SQL comments (--) and (/* */)
  let result = sql.replace(/--.*$/gm, '');
  result = result.replace(/\/\*[\s\S]*?\*\//g, '');
  return result;
}

export function validateQuery(
  userQuery: string,
  userResults: QueryResults[] | null,
  expectedQuery: string,
  expectedResults: QueryResults[] | null
): { isSuccess: boolean; message: string } {

  if (!userResults || userResults.length === 0) {
    return { isSuccess: false, message: "La consulta no devolvió resultados o hay un error de sintaxis. Para esta lección, debes terminar con un SELECT para ver los resultados." };
  }

  if (!expectedResults || expectedResults.length === 0) {
    return { isSuccess: false, message: "Error interno: no hay resultados esperados." };
  }

  const cleanUserQuery = stripComments(userQuery);
  const cleanExpectedQuery = stripComments(expectedQuery);

  // Normalizar las consultas para verificar estructura básica
  const uq = cleanUserQuery.toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = cleanExpectedQuery.toLowerCase().replace(/\s+/g, ' ').trim();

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
  // Remove the \b for (select and escape parenthesis
  if (/\(select\b/.test(eq) && !/\(select\b/.test(uq) && eq.includes('(select') && !uq.includes('(select')) {
    // A fallback for the subquery just in case. The simpler includes is often enough.
    if (!uq.includes('(select')) {
        return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
    }
  }

  // Use the LAST result set in the array to validate.
  // This allows lessons teaching DDL/TCL (e.g. CREATE TABLE ..., SELECT * FROM ...)
  // to be validated based on the final SELECT query.
  const lastUserRes = userResults[userResults.length - 1];
  const lastExpectedRes = expectedResults[expectedResults.length - 1];

  // Comparar columnas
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
