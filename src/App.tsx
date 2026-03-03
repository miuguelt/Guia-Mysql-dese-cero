import { useState, useEffect } from 'react';
import { useStore } from './store/useStore';
import { useDatabase } from './hooks/useDatabase';
import { lessons } from './data/levels';
import { Sidebar } from './components/Sidebar';
import { Badges } from './components/Badges';
import { SchemaExplorer } from './components/SchemaExplorer';
import { SQLEditor } from './components/SQLEditor';
import { ResultsTable } from './components/ResultsTable';
import { validateQuery } from './utils/validation';
import { type QueryResults } from './types';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Menu, Database as DatabaseIcon, BookOpen, Terminal } from 'lucide-react';
import clsx from 'clsx';

function App() {
  const { currentLessonId, completeLesson } = useStore();
  const { isReady, error: dbError, execQuery, loadSeed } = useDatabase();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<QueryResults[] | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);
  const [isMobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'theory' | 'schema' | 'badges'>('theory');
  const [mode, setMode] = useState<'challenge' | 'free'>('challenge');
  const [dbRefreshKey, setDbRefreshKey] = useState(0);

  const currentLesson = lessons.find(l => l.id === currentLessonId) || lessons[0];

  useEffect(() => {
    if (isReady && currentLesson && mode === 'challenge') {
      setResults(null);
      setQueryError(null);
      setValidationResult(null);
      setQuery("-- Escribe tu código SQL aquí\n");
      loadSeed(currentLesson.seed);
      setDbRefreshKey(prev => prev + 1);
    }
  }, [isReady, currentLessonId, loadSeed, currentLesson, mode]);

  const handleRunQuery = () => {
    const userRes = execQuery(query);
    setDbRefreshKey(prev => prev + 1); // For updating schema explorer on schema changes

    if (!userRes && dbError) {
      setResults(null);
      setQueryError(dbError);
      setValidationResult(null);
      return;
    }

    setResults(userRes);
    setQueryError(null);

    if (mode === 'challenge') {
      const expectedRes = execQuery(currentLesson.expectedQuery);
      const validation = validateQuery(query, userRes, currentLesson.expectedQuery, expectedRes);
      setValidationResult(validation);

      if (validation.isSuccess) {
        completeLesson(currentLesson.id);
      }
    } else {
      setValidationResult(null);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[var(--color-dark-bg)] text-[var(--color-text-main)] overflow-hidden">
      <Sidebar isMobileOpen={isMobileOpen} setMobileOpen={setMobileOpen} />

      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <header className="h-14 shrink-0 border-b border-[var(--color-border)] flex items-center justify-between px-4 lg:px-6 bg-[var(--color-dark-panel)]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 hover:bg-[var(--color-dark-bg)] rounded-md text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] transition-colors"
            >
              <Menu size={20} />
            </button>
            <h2 className="text-lg font-semibold truncate max-w-[200px] md:max-w-none">
              {mode === 'challenge' ? currentLesson.title : 'Modo Libre'}
            </h2>
          </div>

          <div className="flex items-center bg-[var(--color-dark-bg)] p-1 rounded-md border border-[var(--color-border)]">
            <button
              onClick={() => setMode('challenge')}
              className={clsx(
                "px-3 py-1 text-sm rounded transition-colors flex items-center gap-2",
                mode === 'challenge' ? "bg-[var(--color-primary)] text-white" : "text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
              )}
            >
              <BookOpen size={16} /> <span className="hidden sm:inline">Reto</span>
            </button>
            <button
              onClick={() => {
                setMode('free');
                setQuery("-- Escribe tu código SQL libremente.\n-- La BD actual contiene las tablas del último reto cargado.\n");
                setResults(null);
                setQueryError(null);
                setValidationResult(null);
              }}
              className={clsx(
                "px-3 py-1 text-sm rounded transition-colors flex items-center gap-2",
                mode === 'free' ? "bg-[var(--color-primary)] text-white" : "text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
              )}
            >
              <Terminal size={16} /> <span className="hidden sm:inline">Modo Libre</span>
            </button>
          </div>
        </header>

        <div className="flex-1 p-4 lg:p-6 flex flex-col lg:flex-row gap-6 overflow-y-auto lg:overflow-hidden">
          {/* Left Column */}
          <div className="flex-1 flex flex-col min-h-[400px] lg:min-h-0 lg:overflow-hidden bg-[var(--color-dark-panel)] rounded-lg border border-[var(--color-border)] shadow-lg">

            <div className="flex border-b border-[var(--color-border)] px-2 pt-2 bg-[var(--color-dark-bg)] overflow-x-auto shrink-0">
              <button
                onClick={() => setActiveTab('theory')}
                className={clsx(
                  "px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                  activeTab === 'theory' ? "border-[var(--color-primary)] text-[var(--color-primary)]" : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
                )}
              >
                Teoría & Misión
              </button>
              <button
                onClick={() => setActiveTab('schema')}
                className={clsx(
                  "px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap",
                  activeTab === 'schema' ? "border-[var(--color-primary)] text-[var(--color-primary)]" : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
                )}
              >
                <DatabaseIcon size={16} /> Esquema BD
              </button>
              <button
                onClick={() => setActiveTab('badges')}
                className={clsx(
                  "px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                  activeTab === 'badges' ? "border-[var(--color-primary)] text-[var(--color-primary)]" : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
                )}
              >
                Logros
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 lg:p-6 flex flex-col gap-6">
              {activeTab === 'badges' && <Badges />}

              {activeTab === 'schema' && <SchemaExplorer dbRefreshKey={dbRefreshKey} />}

              {activeTab === 'theory' && mode === 'challenge' && (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentLesson.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                    className="flex flex-col gap-6"
                  >
                    <div>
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

              {activeTab === 'theory' && mode === 'free' && (
                <div className="h-full flex flex-col items-center justify-center text-[var(--color-text-muted)] p-8 text-center gap-4">
                  <Terminal size={48} className="opacity-50" />
                  <p className="text-lg">Estás en el <strong>Modo Libre</strong>.</p>
                  <p>Puedes crear tablas, insertar datos y ejecutar cualquier consulta SQL sin restricciones.</p>
                  <p className="text-sm">Ve a la pestaña de "Esquema BD" para ver las tablas actuales.</p>
                </div>
              )}

              {validationResult && mode === 'challenge' && activeTab === 'theory' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={clsx(
                    "p-4 rounded-md border flex items-start gap-3 shadow-md shrink-0",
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
          </div>

          {/* Right Column: Editor & Results */}
          <div className="flex-1 flex flex-col gap-4 min-h-[600px] lg:min-h-0">
            <div className="flex-1 min-h-[300px] shadow-lg rounded-md relative z-0">
              <SQLEditor
                query={query}
                onChange={(v) => setQuery(v || "")}
                onRun={handleRunQuery}
              />
            </div>

            <div className="h-1/2 min-h-[300px] flex flex-col bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg overflow-hidden shrink-0 lg:shrink">
              <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)] flex items-center justify-between shrink-0">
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
