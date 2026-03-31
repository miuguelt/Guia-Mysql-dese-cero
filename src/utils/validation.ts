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

  // Eliminar comentarios para la validación estructural
  const cleanUq = userQuery
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/--.*$/gm, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

  const eq = expectedQuery.toLowerCase().replace(/\s+/g, ' ').trim();

  // Validaciones de palabras clave por nivel/lección
  const requiredKeywords: Record<string, string> = {
    'where': 'Tu consulta debe incluir la cláusula WHERE.',
    'join': 'Tu consulta debe incluir un JOIN.',
    'group by': 'Tu consulta debe incluir GROUP BY.',
    'having': 'Tu consulta debe incluir HAVING.',
    'order by': 'Tu consulta debe incluir ORDER BY.',
    'limit': 'Tu consulta debe incluir LIMIT.',
    'create view': 'Tu consulta debe usar CREATE VIEW.',
    'begin transaction': 'Debes usar BEGIN TRANSACTION;'
  };

  for (const [keyword, errorMessage] of Object.entries(requiredKeywords)) {
    if (eq.includes(keyword) && !cleanUq.includes(keyword)) {
      return { isSuccess: false, message: errorMessage };
    }
  }

  // Validación especial para subconsultas (permite espacios entre paréntesis y SELECT)
  if (eq.includes('(select') && !/\(\s*select/.test(cleanUq)) {
    return { isSuccess: false, message: 'Tu consulta debe usar una subconsulta.' };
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

  // Comparar datos O(1) complexity via direct index access
  for (let i = 0; i < eVals.length; i++) {
    for (let j = 0; j < eVals[i].length; j++) {
      if (String(uVals[i][j]) !== String(eVals[i][j])) {
        return { isSuccess: false, message: `Los datos devueltos no coinciden con los esperados en la fila ${i + 1}.` };
      }
    }
  }

  return { isSuccess: true, message: "¡Correcto! Has completado el reto." };
}
