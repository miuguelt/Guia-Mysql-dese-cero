import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  // Strip single-line comments (-- ...) and multi-line comments (/* ... */)
  // while attempting to not break strings (a robust parser is complex, but this covers basics)
  return sql.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
}

export function hasKeyword(sql: string, keyword: string): boolean {
  // Check for exact word matches so we don't trip on table names like `where_it_at`
  const regex = new RegExp(`\\b${keyword}\\b`, 'i');
  return regex.test(sql);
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

  // Normalizar las consultas para verificar estructura básica
  const cleanUq = stripComments(userQuery);
  const cleanEq = stripComments(expectedQuery);

  const uq = cleanUq.toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = cleanEq.toLowerCase().replace(/\s+/g, ' ').trim();

  // Validaciones de palabras clave por nivel/lección
  if (hasKeyword(eq, 'where') && !hasKeyword(uq, 'where')) {
    return { isSuccess: false, message: "Tu consulta debe incluir la cláusula WHERE." };
  }
  if (hasKeyword(eq, 'join') && !hasKeyword(uq, 'join')) {
    return { isSuccess: false, message: "Tu consulta debe incluir un JOIN." };
  }
  if (hasKeyword(eq, 'group by') && !hasKeyword(uq, 'group by')) {
    return { isSuccess: false, message: "Tu consulta debe incluir GROUP BY." };
  }
  if (eq.includes('(select') && !uq.includes('(select')) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
  }

  // Comparamos siempre con el ÚLTIMO result set devuelto para permitir sentencias previas (ej: CREATE INDEX, BEGIN)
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
