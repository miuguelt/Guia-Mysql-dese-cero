import { useState, useEffect, useMemo } from 'react';
import { useStore } from './store/useStore';
import { useDatabase } from './hooks/useDatabase';
import { lessons } from './data/levels';
import { Sidebar } from './components/Sidebar';
import { SQLEditor } from './components/SQLEditor';
import { ResultsTable } from './components/ResultsTable';
import { SchemaViewer } from './components/SchemaViewer';
import { validateQuery } from './utils/validation';
import { type QueryResults } from './types';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';
import clsx from 'clsx';

function App() {
  const { currentLessonId, completeLesson } = useStore();
  const { isReady, execQuery, loadSeed, resetDb } = useDatabase();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<QueryResults[] | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);
  const [lastRun, setLastRun] = useState(0);

  const currentLesson = useMemo(() => {
    return lessons.find(l => l.id === currentLessonId) || lessons[0];
  }, [currentLessonId]);

  useEffect(() => {
    let active = true;
    if (isReady && currentLesson) {
      setTimeout(() => {
        if (active) {
          setResults(null);
          setQueryError(null);
          setValidationResult(null);
          setQuery("-- Escribe tu código SQL aquí\n");
          if (!currentLesson.isFreeExplorer) {
            resetDb();
            loadSeed(currentLesson.seed);
          } else {
            resetDb();
          }
        }
      }, 0);
    }
    return () => {
      active = false;
    };
  }, [isReady, currentLesson, loadSeed, resetDb]);

  const handleRunQuery = () => {
    // 1. Ejecutar la query del usuario
    const { results: userRes, error } = execQuery(query);

    // Update last run time to trigger schema refresh
    setLastRun(Date.now());

    // When evaluating DDL/DML, results is empty but truthy, which is correct
    if (!userRes && error) {
      setResults(null);
      setQueryError(error);
      setValidationResult(null);
      return;
    }

    setResults(userRes);
    setQueryError(null);

    // If we are in Free Explorer mode, we bypass validation
    if (currentLesson.isFreeExplorer) {
      setValidationResult({
        isSuccess: true,
        message: "¡Consulta ejecutada! Revisa los resultados o el esquema."
      });
      completeLesson(currentLesson.id);
      return;
    }

    // 2. Ejecutar la query esperada para comparar
    // Reiniciar y sembrar DB antes de expectedQuery para no mezclar estados
    resetDb();
    loadSeed(currentLesson.seed);
    const { results: expectedRes } = execQuery(currentLesson.expectedQuery);

    // Reiniciar y sembrar DB de nuevo para que el usuario siga trabajando
    resetDb();
    loadSeed(currentLesson.seed);
    // Y re-ejecutar la del usuario para dejar la db en el estado que la dejó
    execQuery(query);

    // 3. Validar
    const validation = validateQuery(query, userRes, currentLesson.expectedQuery, expectedRes);
    setValidationResult(validation);

    if (validation.isSuccess) {
      completeLesson(currentLesson.id);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[var(--color-dark-bg)] text-[var(--color-text-main)] overflow-hidden">
      <Sidebar />

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-[var(--color-border)] flex items-center px-6 bg-[var(--color-dark-panel)]">
          <h2 className="text-lg font-semibold">{currentLesson.title}</h2>
        </header>

        <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
          {/* Left Column: Theory & Task */}
          <div className="flex flex-col gap-6 overflow-y-auto pr-2">
            {!currentLesson.isFreeExplorer && (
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
            )}

            {currentLesson.isFreeExplorer && (
              <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg">
                <h3 className="text-xl font-bold mb-4 text-[var(--color-primary)]">Modo Libre</h3>
                <div className="text-[var(--color-text-main)] whitespace-pre-wrap leading-relaxed text-base mb-4">
                  {currentLesson.theory}
                </div>
              </div>
            )}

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

            {currentLesson.isFreeExplorer && (
              <SchemaViewer execQuery={execQuery} lastRun={lastRun} />
            )}
          </div>

          {/* Right Column: Editor & Results */}
          <div className="flex flex-col gap-4 h-full min-h-0">
            <div className="h-1/2 min-h-[200px] shadow-lg rounded-md">
              <SQLEditor
                query={query}
                onChange={(v) => setQuery(v || "")}
                onRun={handleRunQuery}
              />
            </div>

            <div className="h-1/2 min-h-[200px] flex flex-col bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)] flex items-center justify-between">
                <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">Resultados de la Ejecución</span>
              </div>
              <div className="flex-1 overflow-auto p-4 bg-[var(--color-dark-bg)]">
                <ResultsTable results={results} error={queryError} />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
