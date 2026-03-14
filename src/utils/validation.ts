import { type QueryResults } from '../types';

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

  // Strip comments from user query before validation to prevent bypassing checks
  const strippedUserQuery = userQuery
    .replace(/--.*$/gm, '') // Remove single-line comments
    .replace(/\/\*[\s\S]*?\*\//g, ''); // Remove multi-line comments

  // Normalizar las consultas para verificar estructura básica
  const uq = strippedUserQuery.toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = expectedQuery.toLowerCase().replace(/\s+/g, ' ').trim();

  // Validaciones de palabras clave por nivel/lección
  if (/\bwhere\b/.test(eq) && !/\bwhere\b/.test(uq)) {
    return { isSuccess: false, message: "Tu consulta debe incluir la cláusula WHERE." };
  }
  if (/\bjoin\b/.test(eq) && !/\bjoin\b/.test(uq)) {
    return { isSuccess: false, message: "Tu consulta debe incluir un JOIN." };
  }
  if (/\bgroup by\b/.test(eq) && !/\bgroup by\b/.test(uq)) {
    return { isSuccess: false, message: "Tu consulta debe incluir GROUP BY." };
  }
  if (/\bhaving\b/.test(eq) && !/\bhaving\b/.test(uq)) {
    return { isSuccess: false, message: "Tu consulta debe incluir HAVING." };
  }
  if (/\border by\b/.test(eq) && !/\border by\b/.test(uq)) {
    return { isSuccess: false, message: "Tu consulta debe incluir ORDER BY." };
  }
  if (/\blimit\b/.test(eq) && !/\blimit\b/.test(uq)) {
    return { isSuccess: false, message: "Tu consulta debe incluir LIMIT." };
  }
  if (eq.includes('(select') && !uq.includes('(select')) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
  }

  // Comparar columnas
  const uCols = userResults[0].columns;
  const eCols = expectedResults[0].columns;

  if (uCols.length !== eCols.length) {
    return { isSuccess: false, message: `Se esperaban ${eCols.length} columnas, pero devolviste ${uCols.length}.` };
  }

  // Comparar filas
  const uVals = userResults[0].values;
  const eVals = expectedResults[0].values;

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
