import { useState, useEffect } from 'react';
import { useStore } from './store/useStore';
import { useDatabase } from './hooks/useDatabase';
import { lessons } from './data/levels';
import { Sidebar } from './components/Sidebar';
import { SQLEditor } from './components/SQLEditor';
import { ResultsTable } from './components/ResultsTable';
import { Explorer } from './components/Explorer';
import { ERDiagram } from './components/ERDiagram';
import { validateQuery } from './utils/validation';
import { type QueryResults } from './types';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Menu, Lightbulb } from 'lucide-react';
import clsx from 'clsx';

function App() {
  const { currentLessonId, completeLesson } = useStore();
  const { isReady, error: dbError, execQuery, loadSeed } = useDatabase();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<QueryResults[] | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [schema, setSchema] = useState<any[]>([]);

  const isExplorer = currentLessonId === 'explorer';
  const currentLesson = lessons.find(l => l.id === currentLessonId) || lessons[0];

  useEffect(() => {
    if (isReady && !isExplorer && currentLesson) {
      setResults(null);
      setQueryError(null);
      setValidationResult(null);
      setQuery("-- Escribe tu código SQL aquí\n");
      loadSeed(currentLesson.seed);
      setIsMobileMenuOpen(false); // Close menu on lesson change

      // Extract schema using simple PRAGMA or parsing for the ER Diagram
      const extractedSchema: any[] = [];
      const tableNamesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (tableNamesRes && tableNamesRes.length > 0 && tableNamesRes[0].values) {
        tableNamesRes[0].values.forEach((row: any) => {
          const tableName = row[0];
          const pragmaRes = execQuery(`PRAGMA table_info('${tableName}');`);
          if (pragmaRes && pragmaRes.length > 0 && pragmaRes[0].values) {
            const columns = pragmaRes[0].values.map((pRow: any) => {
              // PRAGMA columns: cid, name, type, notnull, dflt_value, pk
              return {
                name: pRow[1],
                type: pRow[2],
                isPrimary: pRow[5] > 0,
                // Simple heuristic for foreign keys in this controlled environment
                isForeign: pRow[1].endsWith('_id')
              };
            });
            extractedSchema.push({ name: tableName, columns });
          }
        });
      }
      setSchema(extractedSchema);
    }
  }, [isReady, currentLessonId, loadSeed, currentLesson, isExplorer, execQuery]);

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

    const expectedRes = execQuery(currentLesson.expectedQuery);
    const validation = validateQuery(query, userRes, currentLesson.expectedQuery, expectedRes);
    setValidationResult(validation);

    if (validation.isSuccess) {
      completeLesson(currentLesson.id);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[var(--color-dark-bg)] text-[var(--color-text-main)] overflow-hidden">

      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar with mobile toggle */}
      <div className={clsx(
        "fixed md:static inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-in-out h-full",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <Sidebar onClose={() => setIsMobileMenuOpen(false)} />
      </div>

      <main className="flex-1 flex flex-col min-w-0 w-full">
        <header className="h-14 border-b border-[var(--color-border)] flex items-center px-4 bg-[var(--color-dark-panel)] shrink-0">
          <button
            className="md:hidden mr-4 text-[var(--color-text-muted)] hover:text-white transition-colors"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu size={24} />
          </button>
          <h2 className="text-lg font-semibold truncate text-[var(--color-text-main)]">{isExplorer ? 'Explorador Libre' : currentLesson.title}</h2>
        </header>

        {isExplorer ? (
          <Explorer />
        ) : (
          <div className="flex-1 p-4 md:p-6 flex flex-col lg:flex-row gap-6 overflow-hidden">
            {/* Left Column: Theory & Task */}
            <div className="flex flex-col gap-6 w-full lg:w-1/2 overflow-y-auto shrink-0 pb-4 pr-1 scrollbar-hide">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentLesson.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="bg-[var(--color-dark-panel)] p-5 md:p-6 rounded-lg border border-[var(--color-border)] shadow-lg"
                >
                  <div className="mb-6">
                    <h3 className="text-xl font-bold mb-4 text-[var(--color-primary)] flex items-center gap-2">
                      <Lightbulb className="text-yellow-400" size={24} /> Teoría
                    </h3>
                    <div className="text-[var(--color-text-main)] whitespace-pre-wrap leading-relaxed text-sm md:text-base">
                      {currentLesson.theory}
                    </div>
                  </div>

                  <div className="bg-[var(--color-dark-bg)] p-4 md:p-5 rounded-md border-l-4 border-[var(--color-primary)] shadow-inner mb-6">
                    <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Tu Misión</h3>
                    <p className="text-base md:text-lg text-[var(--color-text-main)]">{currentLesson.task}</p>
                  </div>

                  {schema.length > 0 && <ERDiagram tables={schema} />}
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

            {/* Right Column: Editor & Results */}
            <div className="flex flex-col gap-4 w-full lg:w-1/2 h-full min-h-[500px]">
              <div className="flex-1 shadow-lg rounded-md overflow-hidden min-h-[200px]">
                <SQLEditor
                  query={query}
                  onChange={(v) => setQuery(v || "")}
                  onRun={handleRunQuery}
                />
              </div>

              <div className="flex-1 flex flex-col bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg overflow-hidden min-h-[200px]">
                <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)] flex items-center justify-between shrink-0">
                  <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">Resultados de la Ejecución</span>
                </div>
                <div className="flex-1 overflow-auto p-4 bg-[var(--color-dark-bg)]">
                  <ResultsTable results={results} error={queryError} />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
