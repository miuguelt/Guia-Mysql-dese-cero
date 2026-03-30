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
import { CheckCircle2, XCircle, Trophy, BookOpen, Database as DbIcon } from 'lucide-react';
import clsx from 'clsx';

function App() {
  const { currentLessonId, completeLesson, xp } = useStore();
  const { isReady, execQuery, loadSeed } = useDatabase();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<QueryResults[] | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);
  const [lastRun, setLastRun] = useState<number>(Date.now());
  const [activeTab, setActiveTab] = useState<'theory' | 'schema'>('theory');

  const currentLesson = useMemo(() => {
    return lessons.find(l => l.id === currentLessonId) || lessons[0];
  }, [currentLessonId]);

  useEffect(() => {
    if (isReady && currentLesson) {
      setResults(null);
      setQueryError(null);
      setValidationResult(null);
      setQuery("-- Escribe tu código SQL aquí\n");
      loadSeed(currentLesson.seed);
      setLastRun(Date.now());
      setActiveTab('theory');
    }
  }, [isReady, currentLessonId, loadSeed, currentLesson]);

  const handleRunQuery = () => {
    // 1. Ejecutar la query del usuario
    const { results: userRes, error: userErr } = execQuery(query);
    setLastRun(Date.now());

    if (userErr) {
      setResults(null);
      setQueryError(userErr);
      setValidationResult(null);
      return;
    }

    setResults(userRes);
    setQueryError(null);

    // Si es modo explorador libre, no validamos contra expectedQuery
    if (currentLesson.isFreeExplorer) {
      const validation = validateQuery(query, userRes, "", null, true);
      setValidationResult(validation);
      if (validation.isSuccess) completeLesson(currentLesson.id);
      return;
    }

    // 2. Ejecutar la query esperada para comparar aislando el estado
    // Guardamos estado recargando la semilla antes y después de la query esperada
    loadSeed(currentLesson.seed);
    const { results: expectedRes } = execQuery(currentLesson.expectedQuery);

    // Restaurar el estado inicial (el usuario tendrá que volver a correr su query si hizo DML,
    // pero para validación es suficiente). O idealmente, solo recargamos si sabemos que fue un SELECT.
    // Para simplificar, recargamos la semilla y corremos la query del usuario de nuevo en background
    // para dejar la DB en el estado en el que la dejó el usuario.
    loadSeed(currentLesson.seed);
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
        <header className="h-14 border-b border-[var(--color-border)] flex items-center justify-between px-6 bg-[var(--color-dark-panel)]">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            {currentLesson.title}
            {currentLesson.isFreeExplorer && <span className="text-xs bg-purple-500/20 text-purple-400 px-2 py-1 rounded-full border border-purple-500/30">Sandbox Mode</span>}
          </h2>
          <div className="flex items-center gap-2 text-[var(--color-primary)] font-bold bg-[var(--color-primary)]/10 px-3 py-1.5 rounded-full border border-[var(--color-primary)]/30">
            <Trophy size={18} />
            <span>{xp} XP</span>
          </div>
        </header>

        <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
          {/* Left Column: Theory, Schema & Task */}
          <div className="flex flex-col gap-4 h-full min-h-0">

            {/* Tabs */}
            <div className="flex gap-2 border-b border-[var(--color-border)] px-2">
              <button
                onClick={() => setActiveTab('theory')}
                className={clsx(
                  "px-4 py-2 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors",
                  activeTab === 'theory'
                    ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                    : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
                )}
              >
                <BookOpen size={16} /> Teoría
              </button>
              <button
                onClick={() => setActiveTab('schema')}
                className={clsx(
                  "px-4 py-2 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors",
                  activeTab === 'schema'
                    ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                    : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
                )}
              >
                <DbIcon size={16} /> Esquema BD
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto pr-2 relative">
              <AnimatePresence mode="wait">
                {activeTab === 'theory' ? (
                  <motion.div
                    key="theory-tab"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col gap-6"
                  >
                    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg">
                      <div className="mb-6">
                        <div className="text-[var(--color-text-main)] whitespace-pre-wrap leading-relaxed text-base">
                          {currentLesson.theory}
                        </div>
                      </div>

                      <div className="bg-[var(--color-dark-bg)] p-5 rounded-md border-l-4 border-[var(--color-primary)] shadow-inner">
                        <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Tu Misión</h3>
                        <p className="text-lg">{currentLesson.task}</p>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="schema-tab"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                    className="h-full"
                  >
                    <SchemaViewer execQuery={execQuery} lastRun={lastRun} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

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
