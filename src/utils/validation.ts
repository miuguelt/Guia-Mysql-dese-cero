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

  // Strip SQL comments (-- and /* ... */)
  const stripComments = (sql: string) => {
    return sql.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  };

  const userQueryClean = stripComments(userQuery);
  const expectedQueryClean = stripComments(expectedQuery);

  // Normalizar las consultas para verificar estructura básica
  const uq = userQueryClean.toLowerCase().replace(/\s+/g, ' ').trim();
  const eq = expectedQueryClean.toLowerCase().replace(/\s+/g, ' ').trim();

  // Validaciones de palabras clave por nivel/lección
  // We use word boundaries \b where applicable to ensure we don't match substrings (e.g. 'where' inside a string or column name like 'nowhere')
  const keywordChecks = [
    { keyword: 'where', regex: /\bwhere\b/ },
    { keyword: 'join', regex: /\bjoin\b/ },
    { keyword: 'group by', regex: /\bgroup\s+by\b/ },
    { keyword: 'having', regex: /\bhaving\b/ },
    { keyword: 'order by', regex: /\border\s+by\b/ },
    { keyword: 'limit', regex: /\blimit\b/ },
    { keyword: '(select', regex: /\(\s*select\b/ }
  ];

  for (const check of keywordChecks) {
    if (check.regex.test(eq) && !check.regex.test(uq)) {
      return { isSuccess: false, message: `Tu consulta debe incluir la instrucción o cláusula ${check.keyword.toUpperCase()}.` };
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
