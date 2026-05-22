import sys
import re

# src/data/levels.ts
with open("src/data/levels.ts", "r") as f:
    content = f.read()

content = content.replace(
    "level: number;",
    "level: number;\n  isFreeExplorer?: boolean;"
)

level5_code = """  },
  // Nivel 5: Explorador Libre
  {
    id: "lvl5-1",
    level: 5,
    title: "Explorador Libre",
    description: "Sandbox para experimentar libremente con la base de datos.",
    theory: "¡Felicidades por llegar hasta aquí! En este modo explorador puedes crear tus propias tablas, insertar datos, modificarlos y borrarlos. Utiliza este espacio como tu entorno de pruebas personal para poner en práctica todo lo que has aprendido o experimentar con nuevos comandos SQL.",
    task: "Crea una tabla, inserta algunos datos y realiza una consulta para verlos.",
    seed: "",
    expectedQuery: "",
    isFreeExplorer: true
  }
];
"""

content = content.replace("  }\n];", level5_code)

with open("src/data/levels.ts", "w") as f:
    f.write(content)

# src/components/Sidebar.tsx
with open("src/components/Sidebar.tsx", "r") as f:
    content = f.read()

content = content.replace(
    "import { CheckCircle, Circle } from 'lucide-react';",
    "import { CheckCircle, Circle } from 'lucide-react';\nimport { useMemo } from 'react';"
)

content = content.replace(
    "const levels = [1, 2, 3, 4];",
    "const levels = [1, 2, 3, 4, 5];"
)

content = content.replace(
    "const levelNames = [\"Fundamentos\", \"Intermedio\", \"Avanzado\", \"Maestro\"];",
    "const levelNames = [\"Fundamentos\", \"Intermedio\", \"Avanzado\", \"Maestro\", \"Explorador Libre\"];"
)

content = content.replace(
    "const { currentLessonId, setCurrentLesson, completedLessons } = useStore();",
    "const { currentLessonId, setCurrentLesson, completedLessons } = useStore();\n\n  const completedLessonsSet = useMemo(() => new Set(completedLessons), [completedLessons]);"
)

content = content.replace(
    "const isCompleted = completedLessons.includes(lesson.id);",
    "const isCompleted = completedLessonsSet.has(lesson.id);"
)

with open("src/components/Sidebar.tsx", "w") as f:
    f.write(content)

# src/hooks/useDatabase.ts
with open("src/hooks/useDatabase.ts", "r") as f:
    content = f.read()

content = content.replace(
    "const execQuery = useCallback((query: string): QueryResults[] | null => {",
    "const execQuery = useCallback((query: string): { results: QueryResults[] | null, error: string | null } => {"
)
content = content.replace(
    "return null;",
    "return { results: null, error: \"Database is not ready\" };"
)

content = content.replace(
    "const results = db.exec(query) as QueryResults[];\n      return results;",
    "const results = db.exec(query) as QueryResults[];\n      return { results, error: null };"
)

content = content.replace(
    "} catch (err: any) {\n      setError(err.message);\n      return null;",
    "} catch (err: unknown) {\n      const message = err instanceof Error ? err.message : 'Unknown error';\n      setError(message);\n      return { results: null, error: message };"
)

content = content.replace(
    "} catch (err: any) {",
    "} catch (err: unknown) {\n      const message = err instanceof Error ? err.message : 'Unknown error';"
)

content = content.replace(
    "setError(`Seed Error: ${err.message}`);",
    "setError(`Seed Error: ${message}`);"
)

reset_db_func = """
  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      // Find all user tables and views
      const query = `
        SELECT name, type
        FROM sqlite_master
        WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%';
      `;
      const res = db.exec(query);

      if (res.length > 0) {
        const rows = res[0].values;
        for (const row of rows) {
          const name = row[0] as string;
          const type = row[1] as string;
          // Use double quotes for identifiers to prevent syntax errors
          db.run(`DROP ${type.toUpperCase()} "${name}";`);
        }
      }
      setError(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(`Reset Error: ${message}`);
    }
  }, [db]);
"""

content = content.replace(
    "return { isReady, error, execQuery, loadSeed };",
    f"{reset_db_func}\n  return {{ isReady, error, execQuery, loadSeed, resetDb }};"
)


with open("src/hooks/useDatabase.ts", "w") as f:
    f.write(content)

# src/utils/validation.ts
with open("src/utils/validation.ts", "r") as f:
    content = f.read()

content = content.replace(
    "const uCols = userResults[0].columns;",
    "// Evaluate the last result set to support DDL/DML ending with a SELECT\n  const lastUserResult = userResults[userResults.length - 1];\n  const lastExpectedResult = expectedResults[expectedResults.length - 1];\n\n  const uCols = lastUserResult.columns;"
)

content = content.replace(
    "const eCols = expectedResults[0].columns;",
    "const eCols = lastExpectedResult.columns;"
)

content = content.replace(
    "const uVals = userResults[0].values;",
    "const uVals = lastUserResult.values;"
)

content = content.replace(
    "const eVals = expectedResults[0].values;",
    "const eVals = lastExpectedResult.values;"
)

with open("src/utils/validation.ts", "w") as f:
    f.write(content)


# src/App.tsx
with open("src/App.tsx", "r") as f:
    content = f.read()

# Add SchemaViewer to imports
content = content.replace(
    "import { ResultsTable } from './components/ResultsTable';",
    "import { ResultsTable } from './components/ResultsTable';\nimport { SchemaViewer } from './components/SchemaViewer';"
)

# Use isReady, error: dbError, execQuery, loadSeed, resetDb
content = content.replace(
    "const { isReady, error: dbError, execQuery, loadSeed } = useDatabase();",
    "const { isReady, error: dbError, execQuery, loadSeed, resetDb } = useDatabase();"
)

# add lastRun state
content = content.replace(
    "const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);",
    "const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);\n  const [lastRun, setLastRun] = useState(0);"
)

# Replace useEffect to use resetDb() before loadSeed()
content = content.replace(
    """  useEffect(() => {
    if (isReady && currentLesson) {
      setResults(null);
      setQueryError(null);
      setValidationResult(null);
      setQuery("-- Escribe tu código SQL aquí\\n");
      loadSeed(currentLesson.seed);
    }
  }, [isReady, currentLessonId, loadSeed, currentLesson]);""",
    """  useEffect(() => {
    if (isReady && currentLesson) {
      setResults(null);
      setQueryError(null);
      setValidationResult(null);
      setQuery("-- Escribe tu código SQL aquí\\n");
      resetDb();
      if (currentLesson.seed) {
        loadSeed(currentLesson.seed);
      }
      setLastRun(prev => prev + 1);
    }
  }, [isReady, currentLessonId, loadSeed, currentLesson, resetDb]);"""
)

# Replace handleRunQuery
handle_run_query = """  const handleRunQuery = () => {
    // 1. Ejecutar la query del usuario
    const { results: userRes, error: userErr } = execQuery(query);
    setLastRun(prev => prev + 1);

    if (userErr || !userRes) {
      setResults(null);
      setQueryError(userErr || dbError);
      setValidationResult(null);
      return;
    }

    setResults(userRes);
    setQueryError(null);

    // Si estamos en explorador libre, no hay validación
    if (currentLesson.isFreeExplorer) {
      setValidationResult(null);
      return;
    }

    // 2. Ejecutar la query esperada para comparar (en background)
    // Recargamos el estado de la bd primero
    resetDb();
    if (currentLesson.seed) loadSeed(currentLesson.seed);
    const { results: expectedRes } = execQuery(currentLesson.expectedQuery);

    // Restauramos y re-ejecutamos la query del usuario
    resetDb();
    if (currentLesson.seed) loadSeed(currentLesson.seed);
    execQuery(query);
    setLastRun(prev => prev + 1);

    // 3. Validar
    const validation = validateQuery(query, userRes, currentLesson.expectedQuery, expectedRes);
    setValidationResult(validation);

    if (validation.isSuccess) {
      completeLesson(currentLesson.id);
    }
  };"""

content = re.sub(r'  const handleRunQuery = \(\) => \{.*?\};', handle_run_query, content, flags=re.DOTALL)


# Replace the left column content based on isFreeExplorer
left_column = """          {/* Left Column: Theory & Task */}
          <div className="flex flex-col gap-6 overflow-y-auto pr-2">
            {currentLesson.isFreeExplorer ? (
              <SchemaViewer execQuery={execQuery} lastRun={lastRun} />
            ) : (
              <>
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

                {validationResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={clsx(
                      "p-4 rounded-md border flex items-start gap-3 shadow-md",
                      validationResult.isSuccess
                        ? "bg-[var(--color-success)]/10 border-[var(--color-success)]/50 text-[var(--color-success)]"
                        : "bg-[var(--color-error)]/10 border-[var(--color-error)]/50 text-[var(--color-error)]"
                    )}
                  >
                    {validationResult.isSuccess ? (
                      <CheckCircle2 size={24} className="shrink-0 mt-0.5" />
                    ) : (
                      <XCircle size={24} className="shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h4 className="font-bold text-lg mb-1">
                        {validationResult.isSuccess ? "¡Misión Cumplida!" : "Algo no está bien"}
                      </h4>
                      <p className="text-sm opacity-90">{validationResult.message}</p>
                    </div>
                  </motion.div>
                )}
              </>
            )}
          </div>"""

# Replace the block (using specific boundaries)
content = re.sub(r'          \{\/\* Left Column: Theory & Task \*\/.*?          </div>\n\n          \{\/\* Right Column: Editor & Results \*\/\}', left_column + '\n\n          {/* Right Column: Editor & Results */}', content, flags=re.DOTALL)

with open("src/App.tsx", "w") as f:
    f.write(content)
