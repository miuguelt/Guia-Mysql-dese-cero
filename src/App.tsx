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
import { CheckCircle2, XCircle, Info } from 'lucide-react';
import clsx from 'clsx';

function App() {
  const { currentLessonId, completeLesson, addBadge, badges } = useStore();
  const { db, isReady, error: dbError, execQuery, loadSeed } = useDatabase();

  const [mode, setMode] = useState<'learning' | 'explorer'>('learning');
  const [query, setQuery] = useState("");
  const [explorerQuery, setExplorerQuery] = useState("-- Ejecuta consultas SQL libres aquí\n");
  const [results, setResults] = useState<QueryResults[] | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const currentLesson = lessons.find(l => l.id === currentLessonId) || lessons[0];

  useEffect(() => {
    if (isReady && currentLesson && mode === 'learning') {
      setResults(null);
      setQueryError(null);
      setValidationResult(null);
      setQuery("-- Escribe tu código SQL aquí\n");
      loadSeed(currentLesson.seed);
      setRefreshTrigger(prev => prev + 1);
    }
  }, [isReady, currentLessonId, loadSeed, currentLesson, mode]);

  const handleRunQuery = () => {
    if (mode === 'learning') {
      const userRes = execQuery(query);

      if (!userRes) {
        setResults(null);
        setQueryError(dbError);
        setValidationResult(null);
        return;
      }

      setResults(userRes);
      setQueryError(null);

      // We handle verification by executing the expected query
      const expectedRes = execQuery(currentLesson.expectedQuery);

      const validation = validateQuery(query, userRes, currentLesson.expectedQuery, expectedRes);
      setValidationResult(validation);

      if (validation.isSuccess) {
        completeLesson(currentLesson.id);

        // Award badge if appropriate
        if (currentLesson.level === 4 && !badges.includes('Maestro SQL')) {
           addBadge('Maestro SQL');
        } else if (currentLesson.level === 3 && !badges.includes('Experto Avanzado')) {
           addBadge('Experto Avanzado');
        } else if (currentLesson.level === 2 && !badges.includes('Analista Intermedio')) {
           addBadge('Analista Intermedio');
        } else if (currentLesson.level === 1 && !badges.includes('Principiante')) {
           addBadge('Principiante');
        }
      }
      setRefreshTrigger(prev => prev + 1);
    } else {
      // Explorer Mode
      const res = execQuery(explorerQuery);
      if (!res) {
        setResults(null);
        setQueryError(dbError);
      } else {
        setResults(res);
        setQueryError(null);
      }
      setRefreshTrigger(prev => prev + 1);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[var(--color-dark-bg)] text-[var(--color-text-main)] overflow-hidden">
      <Sidebar mode={mode} setMode={setMode} />

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-[var(--color-border)] flex items-center px-6 bg-[var(--color-dark-panel)]">
          <h2 className="text-lg font-semibold">
            {mode === 'learning' ? currentLesson.title : "Modo Explorador Libre"}
          </h2>
        </header>

        <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
          {mode === 'learning' ? (
            /* Left Column: Theory & Task (Learning Mode) */
            <div className="flex flex-col gap-6 overflow-y-auto pr-2">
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
            </div>
          ) : (
            /* Left Column: Schema Viewer (Explorer Mode) */
            <div className="flex flex-col gap-4 overflow-hidden shadow-lg rounded-md">
                <div className="bg-[var(--color-dark-panel)] p-4 rounded-t-md border-b border-[var(--color-border)] flex items-start gap-3 text-sm">
                  <Info className="text-[var(--color-primary)] shrink-0 mt-0.5" size={18}/>
                  <p className="text-[var(--color-text-muted)]">
                    Estás en el <strong>Modo Explorador Libre</strong>. Aquí puedes crear tus propias tablas, insertar datos y ejecutar cualquier consulta. El estado se perderá al recargar la página o volver a una lección.
                  </p>
                </div>
                <div className="flex-1 overflow-hidden rounded-b-md">
                   <SchemaViewer db={db} refreshTrigger={refreshTrigger} />
                </div>
            </div>
          )}

          {/* Right Column: Editor & Results */}
          <div className="flex flex-col gap-4 h-full min-h-0">
            <div className="h-1/2 min-h-[200px] shadow-lg rounded-md">
              <SQLEditor
                query={mode === 'learning' ? query : explorerQuery}
                onChange={(v) => mode === 'learning' ? setQuery(v || "") : setExplorerQuery(v || "")}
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
