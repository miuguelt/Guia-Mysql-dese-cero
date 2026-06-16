with open('src/App.tsx', 'r') as f:
    content = f.read()

# Add SchemaViewer import
content = content.replace("import { ResultsTable } from './components/ResultsTable';", "import { ResultsTable } from './components/ResultsTable';\nimport { SchemaViewer } from './components/SchemaViewer';")

# Add lastRun state
content = content.replace('const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);',
                          'const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);\n  const [lastRun, setLastRun] = useState(0);')

# Update useDatabase error var not being used anymore
content = content.replace('const { isReady, error: dbError, execQuery, loadSeed } = useDatabase();', 'const { isReady, execQuery, loadSeed } = useDatabase();')

# Update handleRunQuery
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

    // 2. Ejecutar la query esperada para comparar
    const expectedRes = execQuery(currentLesson.expectedQuery);

    // 3. Validar
    const validation = validateQuery(query, userRes.results, currentLesson.expectedQuery, expectedRes.results);
    setValidationResult(validation);

    if (validation.isSuccess) {
      completeLesson(currentLesson.id);
    }
  };"""

import re
content = re.sub(r'  const handleRunQuery = \(\) => \{[\s\S]*?\};', new_handle, content)

# Insert SchemaViewer below AnimatePresence
content = content.replace('            </AnimatePresence>', '            </AnimatePresence>\n\n            <SchemaViewer execQuery={execQuery} lastRun={lastRun} />')

with open('src/App.tsx', 'w') as f:
    f.write(content)
