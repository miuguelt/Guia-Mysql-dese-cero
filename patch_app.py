import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Add imports
content = content.replace(
    "import { ResultsTable } from './components/ResultsTable';",
    "import { ResultsTable } from './components/ResultsTable';\nimport { SchemaViewer } from './components/SchemaViewer';"
)

# Add lastRun state
content = content.replace(
    '  const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);',
    '  const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);\n  const [lastRun, setLastRun] = useState(0);'
)

# Update handleRunQuery
handle_run_query_new = """
  const handleRunQuery = () => {
    // 1. Ejecutar la query del usuario
    const userRes = execQuery(query);
    setLastRun(Date.now()); // trigger schema update if needed

    if (!userRes) {
      setResults(null);
      setQueryError(dbError);
      setValidationResult(null);
      return;
    }

    setResults(userRes);
    setQueryError(null);

    // Si es modo Explorador Libre, no validamos
    if (currentLesson.isFreeExplorer) {
      setValidationResult(null);
      return;
    }

    // 2. Ejecutar la query esperada para comparar (en background)
    // Recargamos el seed para evitar bleeding state
    loadSeed(currentLesson.seed);
    const expectedRes = execQuery(currentLesson.expectedQuery);
    // Y luego lo volvemos a cargar por seguridad
    loadSeed(currentLesson.seed);

    // 3. Validar
    const validation = validateQuery(query, userRes, currentLesson.expectedQuery, expectedRes);
    setValidationResult(validation);

    if (validation.isSuccess) {
      completeLesson(currentLesson.id);
    }
  };
"""

content = re.sub(
    r'  const handleRunQuery = \(\) => \{.*?(?=  return \()',
    handle_run_query_new,
    content,
    flags=re.DOTALL
)

# Replace the left column with a conditional check
left_col_original = """            <AnimatePresence mode="wait">
              <motion.div
                key={currentLesson.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg"
              >
                <div className="mb-6">
                  <h3 className="text-xl font-bold mb-4 text-[var(--color-primary)]">Teoría</h3>
                  <div className="text-[var(--color-text-main)] whitespace-pre-wrap leading-relaxed text-base">
                    {currentLesson.theory}
                  </div>
                </div>

                <div className="bg-[var(--color-dark-bg)] p-5 rounded-md border-l-4 border-[var(--color-primary)] shadow-inner">
                  <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Tu Misión</h3>
                  <p className="text-lg">{currentLesson.task}</p>
                </div>
              </motion.div>
            </AnimatePresence>"""

left_col_new = """            {currentLesson.isFreeExplorer ? (
              <SchemaViewer execQuery={execQuery} lastRun={lastRun} />
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentLesson.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg"
                >
                  <div className="mb-6">
                    <h3 className="text-xl font-bold mb-4 text-[var(--color-primary)]">Teoría</h3>
                    <div className="text-[var(--color-text-main)] whitespace-pre-wrap leading-relaxed text-base">
                      {currentLesson.theory}
                    </div>
                  </div>

                  <div className="bg-[var(--color-dark-bg)] p-5 rounded-md border-l-4 border-[var(--color-primary)] shadow-inner">
                    <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Tu Misión</h3>
                    <p className="text-lg">{currentLesson.task}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}"""

content = content.replace(left_col_original, left_col_new)

with open('src/App.tsx', 'w') as f:
    f.write(content)
