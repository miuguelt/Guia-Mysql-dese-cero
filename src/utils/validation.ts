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

  // Strip comments before checking for keywords
  const strippedUserQuery = userQuery.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const strippedExpectedQuery = expectedQuery.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');

  // Normalizar las consultas para verificar estructura básica (lower case y un solo espacio)
  const uq = strippedUserQuery.toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = strippedExpectedQuery.toLowerCase().replace(/\s+/g, ' ').trim();

  // Validaciones de palabras clave por nivel/lección
  if (eq.includes('where') && !uq.includes('where')) {
    return { isSuccess: false, message: "Tu consulta debe incluir la cláusula WHERE." };
  }
  if (eq.includes('join') && !uq.includes('join')) {
    return { isSuccess: false, message: "Tu consulta debe incluir un JOIN." };
  }
  if (eq.includes('group by') && !uq.includes('group by')) {
    return { isSuccess: false, message: "Tu consulta debe incluir GROUP BY." };
  }
  if (eq.includes('having') && !uq.includes('having')) {
    return { isSuccess: false, message: "Tu consulta debe incluir HAVING." };
  }
  if (eq.includes('create index') && !uq.includes('create index')) {
    return { isSuccess: false, message: "Tu consulta debe usar CREATE INDEX." };
  }
  if (eq.includes('begin transaction') && !uq.includes('begin transaction') && !uq.includes('begin')) {
    return { isSuccess: false, message: "Tu consulta debe usar transacciones (BEGIN TRANSACTION)." };
  }
  if (eq.includes('create view') && !uq.includes('create view')) {
    return { isSuccess: false, message: "Tu consulta debe usar CREATE VIEW." };
  }
  if (eq.includes('explain') && !uq.includes('explain')) {
    return { isSuccess: false, message: "Tu consulta debe usar EXPLAIN." };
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
