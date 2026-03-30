import { type QueryResults } from '../types';

export function isSafeQuery(query: string): string {
  // Elimina comentarios de una línea (-- comentario)
  let cleanQuery = query.replace(/--.*$/gm, '');
  // Elimina comentarios multi-línea (/* comentario */)
  cleanQuery = cleanQuery.replace(/\/\*[\s\S]*?\*\//g, '');
  return cleanQuery;
}

export function validateQuery(
  userQuery: string,
  userResults: QueryResults[] | null,
  expectedQuery: string,
  expectedResults: QueryResults[] | null,
  isFreeExplorer: boolean = false
): { isSuccess: boolean; message: string } {

  if (isFreeExplorer) {
    return { isSuccess: true, message: "¡Consulta ejecutada con éxito en modo libre!" };
  }

  if (!userResults || userResults.length === 0) {
    return { isSuccess: false, message: "La consulta no devolvió resultados o hay un error de sintaxis. Si estás modificando datos (INSERT, UPDATE, DELETE) o estructuras (CREATE, DROP, ALTER), asegúrate de hacer un SELECT al final." };
  }

  if (!expectedResults || expectedResults.length === 0) {
    return { isSuccess: false, message: "Error interno: no hay resultados esperados." };
  }

  // Normalizar las consultas para verificar estructura básica
  const cleanUserQuery = isSafeQuery(userQuery);
  const uq = cleanUserQuery.toLowerCase().replace(/\s+/g, ' ').trim();
  const cleanExpectedQuery = isSafeQuery(expectedQuery);
  const eq = cleanExpectedQuery.toLowerCase().replace(/\s+/g, ' ').trim();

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
