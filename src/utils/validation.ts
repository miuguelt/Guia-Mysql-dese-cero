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

  // Helper para validar palabras clave enteras y evitar falsos positivos
  const hasKeyword = (query: string, keyword: string) => {
    // Escapar caracteres especiales y crear una regex con bordes de palabra
    const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedKeyword}\\b`, 'i');
    return regex.test(query);
  };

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
  if (hasKeyword(eq, 'order by') && !hasKeyword(uq, 'order by')) {
    return { isSuccess: false, message: "Tu consulta debe incluir ORDER BY." };
  }
  if (hasKeyword(eq, 'limit') && !hasKeyword(uq, 'limit')) {
    return { isSuccess: false, message: "Tu consulta debe incluir LIMIT." };
  }
  if (hasKeyword(eq, 'having') && !hasKeyword(uq, 'having')) {
    return { isSuccess: false, message: "Tu consulta debe incluir HAVING." };
  }
  if (eq.includes('create index') && !uq.includes('create index')) {
    return { isSuccess: false, message: "Tu consulta debe incluir CREATE INDEX." };
  }
  if (eq.includes('create view') && !uq.includes('create view')) {
    return { isSuccess: false, message: "Tu consulta debe incluir CREATE VIEW." };
  }
  if (eq.includes('begin transaction') && !uq.includes('begin transaction')) {
    return { isSuccess: false, message: "Tu consulta debe incluir BEGIN TRANSACTION." };
  }
  if (eq.includes('(select') && !uq.includes('(select')) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
  }

  // Tomar el último resultado para permitir scripts con varias sentencias
  const lastUserResult = userResults[userResults.length - 1];
  const lastExpectedResult = expectedResults[expectedResults.length - 1];

  if (!lastUserResult) {
    return { isSuccess: false, message: "La consulta se ejecutó, pero no devolvió el conjunto de resultados esperado." };
  }

  if (!lastExpectedResult) {
    return { isSuccess: false, message: "Error interno: no hay resultados finales esperados." };
  }

  // Comparar columnas
  const uCols = lastUserResult.columns;
  const eCols = lastExpectedResult.columns;

  if (uCols.length !== eCols.length) {
    return { isSuccess: false, message: `Se esperaban ${eCols.length} columnas, pero devolviste ${uCols.length}.` };
  }

  // Comparar filas
  const uVals = lastUserResult.values;
  const eVals = lastExpectedResult.values;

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
