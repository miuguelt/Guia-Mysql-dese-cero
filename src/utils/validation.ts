import { type QueryResults } from '../types';

export function validateQuery(
  userQuery: string,
  userResults: QueryResults[] | null,
  expectedQuery: string,
  expectedResults: QueryResults[] | null
): { isSuccess: boolean; message: string } {

  if (!userResults || userResults.length === 0) {
    return { isSuccess: false, message: "La consulta no devolvió resultados o hay un error de sintaxis en tu SQL." };
  }

  if (!expectedResults || expectedResults.length === 0) {
    return { isSuccess: false, message: "Error interno: no hay resultados esperados definidos para este reto." };
  }

  // Normalizar las consultas para verificar estructura básica
  const uq = userQuery.toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = expectedQuery.toLowerCase().replace(/\s+/g, ' ').trim();

  // Validaciones de palabras clave por nivel/lección
  if (eq.includes('where') && !uq.includes('where')) {
    return { isSuccess: false, message: "Te falta usar la cláusula WHERE. Recuerda que sirve para filtrar filas según una condición." };
  }
  if (eq.includes('order by') && !uq.includes('order by')) {
    return { isSuccess: false, message: "Te falta usar ORDER BY para ordenar los resultados." };
  }
  if (eq.includes('limit') && !uq.includes('limit')) {
    return { isSuccess: false, message: "Usa LIMIT para restringir el número de resultados devueltos." };
  }
  if (eq.includes('join') && !uq.includes('join')) {
    return { isSuccess: false, message: "Tu consulta debe incluir un JOIN (o INNER JOIN) para combinar las tablas." };
  }
  if (eq.includes('group by') && !uq.includes('group by')) {
    return { isSuccess: false, message: "Tu consulta debe incluir GROUP BY para agrupar los registros antes de contarlos o sumarlos." };
  }
  if (eq.includes('having') && !uq.includes('having')) {
    return { isSuccess: false, message: "Te falta usar HAVING. Recuerda que WHERE no filtra grupos agregados, HAVING sí." };
  }
  if (eq.includes('(select') && !uq.includes('(select')) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta (un SELECT dentro de otro)." };
  }
  if (eq.includes('left join') && !uq.includes('left join')) {
    return { isSuccess: false, message: "Asegúrate de usar LEFT JOIN para incluir todos los registros de la primera tabla, incluso si no tienen coincidencias." };
  }

  // Comparar columnas
  const uCols = userResults[0].columns;
  const eCols = expectedResults[0].columns;

  if (uCols.length !== eCols.length) {
    return { isSuccess: false, message: `El número de columnas es incorrecto. Se esperaban ${eCols.length} columnas, pero devolviste ${uCols.length}.` };
  }

  // Comparar filas
  const uVals = userResults[0].values;
  const eVals = expectedResults[0].values;

  if (uVals.length !== eVals.length) {
    return { isSuccess: false, message: `El número de filas es incorrecto. Se esperaban ${eVals.length} filas, pero devolviste ${uVals.length}. Verifica tus condiciones o agrupaciones.` };
  }

  // Comparar datos
  for (let i = 0; i < eVals.length; i++) {
    for (let j = 0; j < eVals[i].length; j++) {
      if (String(uVals[i][j]) !== String(eVals[i][j])) {
        return { isSuccess: false, message: `Los datos en la fila ${i + 1}, columna '${uCols[j]}' no coinciden. Devolviste '${uVals[i][j]}' pero se esperaba '${eVals[i][j]}'.` };
      }
    }
  }

  return { isSuccess: true, message: "¡Correcto! Has completado el reto." };
}
