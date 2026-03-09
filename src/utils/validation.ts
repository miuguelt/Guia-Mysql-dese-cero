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

  // 1. Quitar comentarios (línea doble guión y bloque) antes de normalizar
  // Esto previene que los usuarios "oculten" palabras clave dentro de comentarios
  const uqClean = userQuery.replace(/--.*$|\/\*[\s\S]*?\*\//gm, '');
  const eqClean = expectedQuery.replace(/--.*$|\/\*[\s\S]*?\*\//gm, '');

  // Normalizar las consultas para verificar estructura básica
  const uq = uqClean.toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = eqClean.toLowerCase().replace(/\s+/g, ' ').trim();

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
  if (eq.includes('(select') && !uq.includes('(select')) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
  }
  if (eq.includes('order by') && !uq.includes('order by')) {
    return { isSuccess: false, message: "Tu consulta debe incluir ORDER BY." };
  }
  if (eq.includes('limit') && !uq.includes('limit')) {
    return { isSuccess: false, message: "Tu consulta debe incluir LIMIT." };
  }

  // Soporte para validación de DDL/TCL:
  // Si la lección es sobre CREATE INDEX, requerimos que la consulta contenga el keyword.
  if (eq.includes('type=\'index\'') || eq.includes('type="index"')) {
    if (!uq.includes('create index')) {
      return { isSuccess: false, message: "Asegúrate de ejecutar CREATE INDEX antes del SELECT de validación." };
    }
  }

  // Soporte para transacciones
  if (userQuery.toLowerCase().includes('begin transaction') || expectedQuery.toLowerCase().includes('begin transaction') || (expectedResults && expectedResults[0].columns.includes('saldo'))) {
      if(!uq.includes('begin transaction') && !uq.includes('begin;')) {
         return { isSuccess: false, message: "Asegúrate de iniciar una transacción con BEGIN TRANSACTION." }
      }
      if(!uq.includes('commit') && !uq.includes('commit;')) {
         return { isSuccess: false, message: "No olvides confirmar tus cambios con COMMIT." }
      }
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
