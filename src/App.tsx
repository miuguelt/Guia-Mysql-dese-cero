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

const LEVEL_COLORS = {
  1: 'text-green-500 border-green-500',
  2: 'text-blue-500 border-blue-500',
  3: 'text-yellow-500 border-yellow-500',
  4: 'text-red-500 border-red-500',
} as Record<number, string>;

function App() {
  const { currentLessonId, completeLesson, appMode, xp, badges } = useStore();
  const { isReady, execQuery, loadSeed, resetDb } = useDatabase();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<QueryResults[] | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);

  const currentLesson = lessons.find(l => l.id === currentLessonId) || lessons[0];
  const levelColorClass = LEVEL_COLORS[currentLesson.level] || 'text-[var(--color-primary)] border-[var(--color-primary)]';

  useEffect(() => {
    if (isReady && appMode === 'learning' && currentLesson) {
      setResults(null);
      setQueryError(null);
      setValidationResult(null);
      setQuery("-- Escribe tu código SQL aquí\n");
      loadSeed(currentLesson.seed);
    } else if (isReady && appMode === 'free_explorer') {
      setResults(null);
      setQueryError(null);
      setValidationResult(null);
      setQuery("-- Explora libremente la base de datos\n");
      resetDb();
    }
  }, [isReady, currentLessonId, loadSeed, resetDb, currentLesson, appMode]);

  const handleRunQuery = () => {
    if (appMode === 'free_explorer') {
      const userRes = execQuery(query);
      if (userRes.error) {
         setResults(null);
         setQueryError(userRes.error);
      } else {
         setResults(userRes.results);
         setQueryError(null);
      }
      return;
    }

    // 1. Ejecutar la query del usuario
    const userRes = execQuery(query);

    if (userRes.error) {
      setResults(null);
      setQueryError(userRes.error);
      setValidationResult(null);
      return;
    }

    setResults(userRes.results);
    setQueryError(null);

    // 2. Ejecutar la query esperada para comparar
    // Recargar semilla antes de ejecutar la query esperada para no sangrar estado
    loadSeed(currentLesson.seed);
    const expectedRes = execQuery(currentLesson.expectedQuery);

    // Restaurar semilla y re-aplicar query del usuario para que la UI muestre el estado correcto de la DB de usuario
    loadSeed(currentLesson.seed);
    execQuery(query);

    // 3. Validar
    const validation = validateQuery(query, userRes.results, currentLesson.expectedQuery, expectedRes.results);
    setValidationResult(validation);

    if (validation.isSuccess) {
      // Calcular XP (ej. 10 * nivel)
      const earnedXp = currentLesson.level * 10;
      let badge;
      // Otorgar badge si es la última lección del nivel
      const levelLessons = lessons.filter(l => l.level === currentLesson.level);
      const isLastLesson = levelLessons[levelLessons.length - 1].id === currentLesson.id;
      if (isLastLesson) {
        badge = `Nivel ${currentLesson.level} Completado`;
      }
      completeLesson(currentLesson.id, earnedXp, badge);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[var(--color-dark-bg)] text-[var(--color-text-main)] overflow-hidden">
      <Sidebar />

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-[var(--color-border)] flex items-center justify-between px-6 bg-[var(--color-dark-panel)]">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            {appMode === 'learning' ? (
              <>
                 <span className={clsx("w-3 h-3 rounded-full bg-current", levelColorClass.split(' ')[0])}></span>
                 {currentLesson.title}
              </>
            ) : (
              "Explorador Libre"
            )}
          </h2>
          <div className="flex items-center gap-4 text-sm font-medium">
            <div className="flex items-center gap-1 text-[var(--color-primary)]">
               <Trophy size={16} />
               <span>{xp} XP</span>
            </div>
            {badges.length > 0 && (
               <div className="flex items-center gap-1 text-yellow-500">
                 <Medal size={16} />
                 <span>{badges.length} Insignias</span>
               </div>
            )}
          </div>
        </header>

        <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
          {/* Left Column: Theory & Task or Schema Viewer */}
          <div className="flex flex-col gap-6 overflow-y-auto pr-2">
            {appMode === 'learning' ? (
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
                      <h3 className={clsx("text-xl font-bold mb-4", levelColorClass.split(' ')[0])}>Teoría</h3>
                      <div className="text-[var(--color-text-main)] whitespace-pre-wrap leading-relaxed text-base">
                        {currentLesson.theory}
                      </div>
                    </div>

                    <div className={clsx("bg-[var(--color-dark-bg)] p-5 rounded-md border-l-4 shadow-inner", levelColorClass.split(' ')[1])}>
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
              <SchemaViewer />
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
