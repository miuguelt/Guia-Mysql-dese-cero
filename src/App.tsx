import { useState, useEffect } from 'react';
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
import { CheckCircle2, XCircle, Database as DatabaseIcon } from 'lucide-react';
import clsx from 'clsx';

function App() {
  const { currentLessonId, completeLesson, addXp } = useStore();
  const { isReady, error: dbError, execQuery, loadSeed, resetDb } = useDatabase();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<QueryResults[] | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);

  const [isFreeMode, setIsFreeMode] = useState(false);
  const [schemaRefresh, setSchemaRefresh] = useState(0);

  const currentLesson = lessons.find(l => l.id === currentLessonId) || lessons[0];

  useEffect(() => {
    if (isReady && currentLesson && !isFreeMode) {
      setResults(null);
      setQueryError(null);
      setValidationResult(null);
      setQuery("-- Escribe tu código SQL aquí\n");
      loadSeed(currentLesson.seed);
    }
  }, [isReady, currentLessonId, loadSeed, currentLesson, isFreeMode]);

  useEffect(() => {
    if (isReady && isFreeMode) {
      setResults(null);
      setQueryError(null);
      setValidationResult(null);
      setQuery("-- Modo Libre: Ejecuta cualquier consulta SQL\n");
      resetDb(); // Clear DB for free mode
      setSchemaRefresh(prev => prev + 1);
    }
  }, [isFreeMode, isReady, resetDb]);

  const handleRunQuery = () => {
    if (isFreeMode) {
      const userRes = execQuery(query);
      if (!userRes) {
        setResults(null);
        // dbError might be stale from the previous render.
        // We will rely on the useEffect below to sync the error state.
      } else {
        setResults(userRes);
        setQueryError(null);
        setSchemaRefresh(prev => prev + 1);
      }
      return;
    }

    // LESSON MODE
    // 1. Ejecutar query esperada con semilla limpia
    loadSeed(currentLesson.seed);
    const expectedRes = execQuery(currentLesson.expectedQuery);

    // 2. Ejecutar query del usuario con semilla limpia
    loadSeed(currentLesson.seed);
    const userRes = execQuery(query);

    if (!userRes) {
      setResults(null);
      // dbError might be stale, but we will sync it via useEffect
      setValidationResult(null);
      return;
    }

    setResults(userRes);
    setQueryError(null);

    // 3. Validar
    const validation = validateQuery(query, userRes, currentLesson.expectedQuery, expectedRes);
    setValidationResult(validation);

    if (validation.isSuccess) {
      completeLesson(currentLesson.id);
      addXp(10);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[var(--color-dark-bg)] text-[var(--color-text-main)] overflow-hidden">
      <Sidebar isFreeMode={isFreeMode} setIsFreeMode={setIsFreeMode} />

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-[var(--color-border)] flex items-center justify-between px-6 bg-[var(--color-dark-panel)]">
          <h2 className="text-lg font-semibold">{isFreeMode ? "Explorador Libre" : currentLesson.title}</h2>
          <button
            onClick={() => setIsFreeMode(!isFreeMode)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors bg-[var(--color-primary)]/10 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/20"
          >
            <DatabaseIcon size={16} />
            {isFreeMode ? "Volver a Lecciones" : "Modo Libre"}
          </button>
        </header>

        <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
          {/* Left Column: Theory & Task OR Schema Viewer */}
          <div className="flex flex-col gap-6 overflow-y-auto pr-2">
            {isFreeMode ? (
              <div className="bg-[var(--color-dark-panel)] rounded-lg border border-[var(--color-border)] shadow-lg overflow-y-auto">
                <SchemaViewer execQuery={execQuery} triggerRefresh={schemaRefresh} />
              </div>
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
