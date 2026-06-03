import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  // Simple implementation to remove -- comments and /* */ comments
  let result = sql;
  result = result.replace(/--.*$/gm, '');
  result = result.replace(/\/\*[\s\S]*?\*\//g, '');
  return result;
}

export function hasKeyword(sql: string, keyword: string): boolean {
  // Use word boundaries for standard keywords, but handle (select specially
  if (keyword === '(select') {
    return sql.includes(keyword);
  }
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

  // Normalizar las consultas para verificar estructura básica, quitando comentarios
  const cleanUq = stripComments(userQuery).toLowerCase().replace(/\s+/g, ' ').trim();
  const cleanEq = stripComments(expectedQuery).toLowerCase().replace(/\s+/g, ' ').trim();

  // Validaciones de palabras clave por nivel/lección usando \b
  const keywordsToCheck = ['where', 'join', 'group by'];
  for (const kw of keywordsToCheck) {
    if (hasKeyword(cleanEq, kw) && !hasKeyword(cleanUq, kw)) {
      return { isSuccess: false, message: `Tu consulta debe incluir la cláusula ${kw.toUpperCase()}.` };
    }
  }

  if (cleanEq.includes('(select') && !cleanUq.includes('(select')) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
  }

  // Para DDL/TCL, evaluar el último conjunto de resultados devuelto
  const uRes = userResults[userResults.length - 1];
  const eRes = expectedResults[expectedResults.length - 1];

  if (!uRes || !eRes) {
      return { isSuccess: false, message: "Error al comparar los resultados de la consulta." };
  }

  // Comparar columnas
  const uCols = uRes.columns;
  const eCols = eRes.columns;

  if (uCols.length !== eCols.length) {
    return { isSuccess: false, message: `Se esperaban ${eCols.length} columnas, pero devolviste ${uCols.length}.` };
  }

  for (let i = 0; i < eCols.length; i++) {
    if (uCols[i] !== eCols[i]) {
       return { isSuccess: false, message: `Las columnas devueltas no coinciden. Se esperaba '${eCols[i]}' pero se obtuvo '${uCols[i]}'.` };
    }
  }

  // Comparar filas
  const uVals = uRes.values;
  const eVals = eRes.values;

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
