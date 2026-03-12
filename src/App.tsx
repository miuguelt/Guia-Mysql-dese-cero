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
import { CheckCircle2, XCircle, Trophy, Medal } from 'lucide-react';
import clsx from 'clsx';

function App() {
  const { currentLessonId, completeLesson, mode, xp, badges, addXp, addBadge, completedLessons } = useStore();
  const { isReady, error: dbError, execQuery, loadSeed } = useDatabase();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<QueryResults[] | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);
  const [schemaRefresh, setSchemaRefresh] = useState(0);

  const currentLesson = lessons.find(l => l.id === currentLessonId) || lessons[0];

  useEffect(() => {
    if (isReady && mode === 'learning') {
      setResults(null);
      setQueryError(null);
      setValidationResult(null);
      setQuery("-- Escribe tu código SQL aquí\n");
      loadSeed(currentLesson.seed);
      setSchemaRefresh(prev => prev + 1);
    } else if (isReady && mode === 'explorer') {
      setResults(null);
      setQueryError(null);
      setValidationResult(null);
      setQuery("-- Modo Libre. Escribe tus consultas SQL aquí.\n");
      loadSeed("");
      setSchemaRefresh(prev => prev + 1);
    }
  }, [isReady, currentLessonId, loadSeed, currentLesson, mode]);

  const handleRunQuery = () => {
    const userRes = execQuery(query);

    if (!userRes) {
      setResults(null);
      setQueryError(dbError);
      setValidationResult(null);
      return;
    }

    setResults(userRes);
    setQueryError(null);

    // Update schema viewer after every run in case DDL was executed
    setSchemaRefresh(prev => prev + 1);

    if (mode === 'learning') {
      // Reload the seed before running the expected query to prevent state bleeding
      loadSeed(currentLesson.seed);
      const expectedRes = execQuery(currentLesson.expectedQuery);
      const validation = validateQuery(query, userRes, currentLesson.expectedQuery, expectedRes);
      setValidationResult(validation);

      if (validation.isSuccess && !completedLessons.includes(currentLesson.id)) {
        completeLesson(currentLesson.id);
        addXp(100);

        // Badge Logic based on XP
        const newXp = xp + 100;
        if (newXp >= 100 && !badges.includes("Principiante SQL")) {
            addBadge("Principiante SQL");
        }
        if (newXp >= 300 && !badges.includes("Investigador")) {
            addBadge("Investigador");
        }
        if (newXp >= 600 && !badges.includes("Arquitecto de Datos")) {
            addBadge("Arquitecto de Datos");
        }
        if (newXp >= 800 && !badges.includes("Maestro SQL")) {
            addBadge("Maestro SQL");
        }
      }

      // Reload the seed again to reset for the user's next attempt if they want to play around,
      // or if they failed and need to try again.
      // We don't want the expected query's side effects to linger either.
      loadSeed(currentLesson.seed);

      // If the query was successful, we re-run it so that the user's modifications
      // are visible in the results/schema viewer.
      if (validation.isSuccess) {
         execQuery(query);
         setSchemaRefresh(prev => prev + 1);
      }
    }
  };

  return (
    <div className="flex h-screen w-full bg-[var(--color-dark-bg)] text-[var(--color-text-main)] overflow-hidden">
      <Sidebar />

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-[var(--color-border)] flex items-center justify-between px-6 bg-[var(--color-dark-panel)]">
          <h2 className="text-lg font-semibold">
            {mode === 'learning' ? currentLesson.title : "Modo Explorador Libre"}
          </h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-[var(--color-primary)] font-bold px-3 py-1 bg-[var(--color-primary)]/10 rounded-full border border-[var(--color-primary)]/20 shadow-sm">
              <Trophy size={18} />
              <span>{xp} XP</span>
            </div>
            {badges.length > 0 && (
              <div className="flex items-center gap-2 text-yellow-500 font-bold px-3 py-1 bg-yellow-500/10 rounded-full border border-yellow-500/20 shadow-sm">
                <Medal size={18} />
                <span>{badges.length} Insignias</span>
              </div>
            )}
          </div>
        </header>

        <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
          {/* Left Column: Theory & Task (Learning Mode) or Schema Viewer (Explorer Mode) */}
          <div className="flex flex-col gap-6 overflow-y-auto pr-2">
            {mode === 'learning' ? (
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
            ) : (
              <div className="h-full bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg flex flex-col">
                 <SchemaViewer execQuery={execQuery} refreshTrigger={schemaRefresh} />
              </div>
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
