with open('src/App.tsx', 'r') as f:
    content = f.read()

import re

# Update handleRunQuery to reload seed between user and expected queries
new_handle = """  const handleRunQuery = () => {
    // 1. Ejecutar la query del usuario
    const userRes = execQuery(query);
    setLastRun(Date.now());

    if (userRes.error) {
      setResults(null);
      setQueryError(userRes.error);
      setValidationResult(null);
      return;
    }

    setResults(userRes.results);
    setQueryError(null);

    if (currentLesson.isFreeExplorer) {
      setValidationResult(null);
      return;
    }

    // Guardamos el estado actual y recargamos seed para no corromper la DB
    // si expectedQuery hace DDL o DML.
    loadSeed(currentLesson.seed);
    const expectedRes = execQuery(currentLesson.expectedQuery);

    // Y luego volvemos a cargar para no dejar la DB en el estado del expectedQuery
    loadSeed(currentLesson.seed);
    // Ejecutamos la del usuario de nuevo para dejar el estado exactamente como
    // el usuario lo dejó en su última ejecución exitosa
    execQuery(query);

    // 3. Validar
    const validation = validateQuery(query, userRes.results, currentLesson.expectedQuery, expectedRes.results);
    setValidationResult(validation);

    if (validation.isSuccess) {
      completeLesson(currentLesson.id);
    }
  };"""

content = re.sub(r'  const handleRunQuery = \(\) => \{[\s\S]*?  \};', new_handle, content)

with open('src/App.tsx', 'w') as f:
    f.write(content)
