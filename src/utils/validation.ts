import { type QueryResults } from '../types';

export function validateQuery(
  userQuery: string,
  userResults: QueryResults[] | null,
  expectedQuery: string,
  expectedResults: QueryResults[] | null
): { isSuccess: boolean; message: string } {

  if (!userResults || userResults.length === 0) {
    return { isSuccess: false, message: "La consulta no devolvió resultados o hay un error de sintaxis. Revisa si escribiste bien los nombres de las tablas y las columnas." };
  }

  if (!expectedResults || expectedResults.length === 0) {
    return { isSuccess: false, message: "Error interno: no hay resultados esperados." };
  }

  // Normalizar las consultas para verificar estructura básica
  const uq = userQuery.toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = expectedQuery.toLowerCase().replace(/\s+/g, ' ').trim();

  // Validaciones inteligentes de palabras clave (actúa como tutor)
  const clauses = [
    { key: 'where', name: 'WHERE', hint: 'Recuerda que para filtrar registros necesitas usar WHERE.' },
    { key: 'order by', name: 'ORDER BY', hint: 'Parece que olvidaste ordenar los resultados. Usa ORDER BY.' },
    { key: 'limit', name: 'LIMIT', hint: 'Debes restringir la cantidad de resultados usando LIMIT.' },
    { key: 'join', name: 'JOIN', hint: 'Necesitas combinar información de varias tablas usando JOIN.' },
    { key: 'group by', name: 'GROUP BY', hint: 'Te falta agrupar los resultados para poder usar funciones agregadas. Usa GROUP BY.' },
    { key: 'having', name: 'HAVING', hint: 'Para filtrar datos que ya están agrupados, utiliza HAVING en lugar de WHERE.' },
    { key: '(select', name: 'Subconsulta', hint: 'Este reto requiere que uses una consulta anidada (subconsulta) dentro de paréntesis.' },
    { key: 'case', name: 'CASE WHEN', hint: 'Te falta incluir la estructura CASE WHEN para aplicar lógica condicional en tus columnas.' },
    { key: 'explain', name: 'EXPLAIN', hint: 'Recuerda utilizar EXPLAIN QUERY PLAN antes de tu SELECT para analizar su ejecución.' }
  ];

  for (const clause of clauses) {
    if (eq.includes(clause.key) && !uq.includes(clause.key)) {
      return { isSuccess: false, message: `Falta cláusula ${clause.name}: ${clause.hint}` };
    }
  }

  // Comparar columnas
  const uCols = userResults[0].columns;
  const eCols = expectedResults[0].columns;

  if (uCols.length !== eCols.length) {
    return {
      isSuccess: false,
      message: `Problema con las columnas: Devolviste ${uCols.length} columnas (${uCols.join(', ')}), pero se esperaban ${eCols.length}. Verifica tu SELECT.`
    };
  }

  // Validación extra por si están en distinto orden
  const sortedUCols = [...uCols].sort();
  const sortedECols = [...eCols].sort();
  if (JSON.stringify(sortedUCols) !== JSON.stringify(sortedECols)) {
    // Es posible que el orden no importe si los datos están bien, pero a nivel de tutoría ayuda saber que seleccionó las columnas correctas
    // De momento lo permitimos si los nombres de columna no coinciden exactamente, a menos que sean diferentes en contenido
  }

  // Comparar filas
  const uVals = userResults[0].values;
  const eVals = expectedResults[0].values;

  if (uVals.length !== eVals.length) {
    return {
      isSuccess: false,
      message: `Cantidad de registros incorrecta: Tu consulta devolvió ${uVals.length} filas, pero la solución espera ${eVals.length}. Revisa tus filtros (WHERE, HAVING) o tu lógica JOIN.`
    };
  }

  // Comparar datos
  for (let i = 0; i < eVals.length; i++) {
    for (let j = 0; j < eVals[i].length; j++) {
      if (String(uVals[i][j]) !== String(eVals[i][j])) {
        return {
          isSuccess: false,
          message: `Inconsistencia de datos: El valor en la fila ${i + 1}, columna '${uCols[j] || j}' es '${uVals[i][j]}', pero se esperaba '${eVals[i][j]}'. Revisa tu ordenamiento (ORDER BY) y tus cálculos.`
        };
      }
    }
  }

  return { isSuccess: true, message: "¡Perfecto! Has escrito la consulta SQL correctamente." };
}
