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
import { CheckCircle2, XCircle, BookOpen, Database } from 'lucide-react';
import clsx from 'clsx';

function App() {
  const { currentLessonId, completeLesson } = useStore();
  const { isReady, execQuery, loadSeed } = useDatabase();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<QueryResults[] | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);
  const [activeTab, setActiveTab] = useState<'theory' | 'schema'>('theory');
  const [lastRun, setLastRun] = useState(0);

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
      setLastRun(prev => prev + 1); // trigger schema refresh
    }
  }, [isReady, currentLesson, loadSeed]);

  const handleRunQuery = () => {
    // 1. Ejecutar la query del usuario
    const { results: userRes, error: userErr } = execQuery(query);

    setLastRun(prev => prev + 1); // trigger schema refresh

    if (userErr) {
      setResults(null);
      setQueryError(userErr);
      setValidationResult(null);
      return;
    }

    setResults(userRes);
    setQueryError(null);

    // Bypass validation for Free Explorer Mode
    if (currentLesson.isFreeExplorer) {
      setValidationResult(null);
      return;
    }

    // 2. Ejecutar la query esperada para comparar (en background)
    // Reload seed before expected query to prevent state bleeding
    loadSeed(currentLesson.seed);
    const { results: expectedRes } = execQuery(currentLesson.expectedQuery);

    // 3. Validar
    const validation = validateQuery(query, userRes, currentLesson.expectedQuery, expectedRes);
    setValidationResult(validation);

    if (validation.isSuccess) {
      completeLesson(currentLesson.id);
    }

    // Reload seed to user state (optional: here we just keep the expected DB state for now,
    // or we could re-run the user's query if it changed state, but usually the user will just move to the next lesson or modify their select).
    // Actually, to keep the user's view of the schema correct if they ran DDL, we should probably re-run their query.
    // Or simpler: just reload the original seed and let them re-run if they want.
    // Let's reload seed and re-run user query to keep the DB in the state the user expects after their query.
    loadSeed(currentLesson.seed);
    execQuery(query);
    setLastRun(prev => prev + 1);
  };

  return (
    <div className="flex h-screen w-full bg-[var(--color-dark-bg)] text-[var(--color-text-main)] overflow-hidden">
      <Sidebar />

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-[var(--color-border)] flex items-center px-6 bg-[var(--color-dark-panel)]">
          <h2 className="text-lg font-semibold">{currentLesson.title}</h2>
        </header>

        <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
          {/* Left Column: Theory & Task / Schema */}
          <div className="flex flex-col gap-6 overflow-y-auto pr-2">

            <div className="flex border-b border-[var(--color-border)] mb-2">
              <button
                className={clsx("flex items-center gap-2 px-4 py-2 border-b-2 font-medium text-sm transition-colors",
                  activeTab === 'theory'
                    ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                    : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
                )}
                onClick={() => setActiveTab('theory')}
              >
                <BookOpen size={16} />
                Misión
              </button>
              <button
                className={clsx("flex items-center gap-2 px-4 py-2 border-b-2 font-medium text-sm transition-colors",
                  activeTab === 'schema'
                    ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                    : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
                )}
                onClick={() => setActiveTab('schema')}
              >
                <Database size={16} />
                Esquema
              </button>
            </div>

            {activeTab === 'theory' ? (
              <div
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
              </div>
            ) : (
              <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg min-h-[300px]">
                <h3 className="text-xl font-bold mb-4 text-[var(--color-primary)]">Esquema de Base de Datos</h3>
                <SchemaViewer lastRun={lastRun} execQuery={execQuery} />
              </div>
            )}

            {validationResult && !currentLesson.isFreeExplorer && (
              <div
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
