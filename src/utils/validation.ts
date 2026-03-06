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

  // Normalizar las consultas para verificar estructura básica
  const uq = userQuery.toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = expectedQuery.toLowerCase().replace(/\s+/g, ' ').trim();

  // Validaciones de palabras clave por nivel/lección
  if (eq.includes('where') && !uq.includes('where')) {
    return { isSuccess: false, message: "Parece que olvidaste la cláusula WHERE para filtrar los datos." };
  }
  if (eq.includes('join') && !uq.includes('join')) {
    return { isSuccess: false, message: "Recuerda usar JOIN para combinar tablas." };
  }
  if (eq.includes('group by') && !uq.includes('group by')) {
    return { isSuccess: false, message: "Debes usar GROUP BY para agrupar los resultados." };
  }
  if (eq.includes('having') && !uq.includes('having')) {
    return { isSuccess: false, message: "Recuerda usar HAVING para filtrar después de agrupar." };
  }
  if (eq.includes('order by') && !uq.includes('order by')) {
    return { isSuccess: false, message: "La consulta requiere que uses ORDER BY para ordenar." };
  }
  if (eq.includes('limit') && !uq.match(/\blimit\b/)) {
    return { isSuccess: false, message: "No olvides usar LIMIT para restringir la cantidad de resultados." };
  }
  if (eq.includes('(select') && !uq.includes('(select')) {
    return { isSuccess: false, message: "Esta lección requiere que uses una subconsulta." };
  }
  if (eq.includes('create index') && !uq.includes('create index')) {
    return { isSuccess: false, message: "Debes usar CREATE INDEX para este reto." };
  }
  if (eq.includes('create view') && !uq.includes('create view')) {
    return { isSuccess: false, message: "Debes usar CREATE VIEW para este reto." };
  }
  if (eq.includes('explain') && !uq.includes('explain')) {
    return { isSuccess: false, message: "Utiliza EXPLAIN QUERY PLAN para ver el plan de ejecución." };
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
