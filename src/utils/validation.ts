import { type QueryResults } from '../types';

function stripComments(query: string): string {
  // Strip single line comments --...
  let noSingle = query.replace(/--.*$/gm, '');
  // Strip multi-line comments /* ... */
  let noMulti = noSingle.replace(/\/\*[\s\S]*?\*\//g, '');
  return noMulti;
}

export function validateQuery(
  userQuery: string,
  userResults: QueryResults[] | null,
  expectedQuery: string,
  expectedResults: QueryResults[] | null
): { isSuccess: boolean; message: string } {

  const cleanUserQuery = stripComments(userQuery);
  const uq = cleanUserQuery.toLowerCase().replace(/\s+/g, ' ').trim();
  const cleanExpectedQuery = stripComments(expectedQuery);
  const eq = cleanExpectedQuery.toLowerCase().replace(/\s+/g, ' ').trim();

  // Handle DDL/TCL requirements implicitly based on presence in expectedQuery
  if (eq.includes('create index') && !uq.includes('create index')) {
    return { isSuccess: false, message: "Tu consulta debe crear un índice (CREATE INDEX)." };
  }
  if (eq.includes('begin transaction') && !uq.includes('begin transaction')) {
    return { isSuccess: false, message: "Tu consulta debe iniciar una transacción (BEGIN TRANSACTION)." };
  }
  if (eq.includes('create view') && !uq.includes('create view')) {
    return { isSuccess: false, message: "Tu consulta debe crear una vista (CREATE VIEW)." };
  }

  // If the query performs mutations or DDL/TCL, they might not return a result set,
  // but our validation system requires a final SELECT to check the state.
  if (!userResults || userResults.length === 0) {
    if (uq.includes('insert') || uq.includes('update') || uq.includes('delete') || uq.includes('create')) {
       return { isSuccess: false, message: "La consulta parece ser una modificación o DDL. Debes incluir una consulta SELECT al final para mostrar y validar los resultados." };
    }
    return { isSuccess: false, message: "La consulta no devolvió resultados o hay un error de sintaxis." };
  }

  if (!expectedResults || expectedResults.length === 0) {
    return { isSuccess: false, message: "Error interno: no hay resultados esperados." };
  }

  // Validaciones de palabras clave por nivel/lección
  if (eq.includes('where') && !uq.includes('where')) {
    return { isSuccess: false, message: "Tu consulta debe incluir la cláusula WHERE." };
  }
  if (eq.includes('order by') && !uq.includes('order by')) {
    return { isSuccess: false, message: "Tu consulta debe incluir ORDER BY." };
  }
  if (eq.includes('limit') && !uq.includes('limit')) {
    return { isSuccess: false, message: "Tu consulta debe incluir LIMIT." };
  }
  if (eq.includes('join') && !uq.includes('join')) {
    return { isSuccess: false, message: "Tu consulta debe incluir un JOIN." };
  }
  if (eq.includes('group by') && !uq.includes('group by')) {
    return { isSuccess: false, message: "Tu consulta debe incluir GROUP BY." };
  }
  if (eq.includes('having') && !uq.includes('having')) {
    return { isSuccess: false, message: "Tu consulta debe incluir la cláusula HAVING." };
  }
  if (eq.includes('(select') && !uq.includes('(select')) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
  }
  if (eq.includes('explain') && !uq.includes('explain')) {
    return { isSuccess: false, message: "Tu consulta debe usar EXPLAIN." };
  }

  // Comparar columnas
  const uCols = userResults[userResults.length - 1].columns;
  const eCols = expectedResults[expectedResults.length - 1].columns;

  if (uCols.length !== eCols.length) {
    return { isSuccess: false, message: `Se esperaban ${eCols.length} columnas, pero devolviste ${uCols.length}.` };
  }

  // Comparar filas
  const uVals = userResults[userResults.length - 1].values;
  const eVals = expectedResults[expectedResults.length - 1].values;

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
