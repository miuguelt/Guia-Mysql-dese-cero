with open('src/utils/validation.ts', 'r') as f:
    content = f.read()

new_content = """import { type QueryResults } from '../types';

export function stripComments(sql: string): string {
  return sql.replace(/--.*$/gm, '').replace(/\\/\\*[\\s\\S]*?\\*\\//g, '').trim();
}

function hasKeyword(sql: string, keyword: string): boolean {
  const regex = new RegExp(`\\\\b${keyword}\\\\b`, 'i');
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
  const uq = stripComments(userQuery).toLowerCase().replace(/\\s+/g, ' ').trim();
  const eq = stripComments(expectedQuery).toLowerCase().replace(/\\s+/g, ' ').trim();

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
  if (hasKeyword(eq, 'create index') && !hasKeyword(uq, 'create index')) {
    return { isSuccess: false, message: "Tu consulta debe incluir CREATE INDEX." };
  }
  if (eq.includes('(select') && !uq.includes('(select')) {
    return { isSuccess: false, message: "Tu consulta debe usar una subconsulta." };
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
"""

with open('src/utils/validation.ts', 'w') as f:
    f.write(new_content)
