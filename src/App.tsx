import { useState, useEffect } from 'react';
import { useStore } from './store/useStore';
import { useDatabase } from './hooks/useDatabase';
import { lessons } from './data/levels';
import { Sidebar } from './components/Sidebar';
import { SQLEditor } from './components/SQLEditor';
import { ResultsTable } from './components/ResultsTable';
import { validateQuery } from './utils/validation';
import { type QueryResults } from './types';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, TerminalSquare } from 'lucide-react';
import clsx from 'clsx';

function App() {
  const { currentLessonId, completeLesson, mode } = useStore();
  const { isReady, error: dbError, execQuery, loadSeed } = useDatabase();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<QueryResults[] | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<{isSuccess: boolean; message: string} | null>(null);

  // Schema visualization
  const [schemaInfo, setSchemaInfo] = useState<{tableName: string, columns: string[]}[]>([]);

  const currentLesson = lessons.find(l => l.id === currentLessonId) || lessons[0];

  useEffect(() => {
    if (isReady && currentLesson && mode === 'learning') {
      setResults(null);
      setQueryError(null);
      setValidationResult(null);
      setQuery("-- Escribe tu código SQL aquí\n");
      loadSeed(currentLesson.seed);
      updateSchemaInfo();
    } else if (isReady && mode === 'explorer') {
      setResults(null);
      setQueryError(null);
      setValidationResult(null);
      setQuery("-- Modo libre: Crea tus tablas y haz consultas.\n");
      // Carga un esquema vacío o mantén el anterior (en este caso lo limpiamos para que empiece de cero)
      loadSeed("");
      updateSchemaInfo();
    }
  }, [isReady, currentLessonId, loadSeed, currentLesson, mode]);

  const updateSchemaInfo = () => {
    const tableRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    if (tableRes && tableRes.length > 0 && tableRes[0].values.length > 0) {
      const tables = tableRes[0].values.map(row => row[0] as string);
      const schema = tables.map(tName => {
        const pragmaRes = execQuery(`PRAGMA table_info('${tName}');`);
        const columns = pragmaRes && pragmaRes.length > 0 ? pragmaRes[0].values.map(row => `${row[1]} (${row[2]})`) : [];
        return { tableName: tName, columns };
      });
      setSchemaInfo(schema);
    } else {
      setSchemaInfo([]);
    }
  };

  const handleRunQuery = () => {
    // 1. Ejecutar la query del usuario
    const userRes = execQuery(query);

    if (mode === 'explorer') {
      // En modo libre no validamos contra nada, solo actualizamos resultados y schema
      if (!userRes) {
        setResults(null);
        setQueryError(dbError);
      } else {
        setResults(userRes);
        setQueryError(null);
      }
      updateSchemaInfo();
      return;
    }

    // Modo Learning: Validar
    if (!userRes) {
      setResults(null);
      setQueryError(dbError);
      setValidationResult(null);
      return;
    }

    setResults(userRes);
    setQueryError(null);

    // 2. Ejecutar la query esperada para comparar
    const expectedRes = execQuery(currentLesson.expectedQuery);

    // 3. Validar
    const validation = validateQuery(query, userRes, currentLesson.expectedQuery, expectedRes);
    setValidationResult(validation);

    if (validation.isSuccess) {
      completeLesson(currentLesson.id, 100);
    }

    updateSchemaInfo();
  };

  return (
    <div className="flex h-screen w-full bg-[var(--color-dark-bg)] text-[var(--color-text-main)] overflow-hidden">
      <Sidebar />

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-[var(--color-border)] flex items-center px-6 bg-[var(--color-dark-panel)]">
          <h2 className="text-lg font-semibold">
            {mode === 'learning' ? currentLesson.title : "Modo Explorador Libre"}
          </h2>
        </header>

        <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
          {/* Left Column: Theory & Task or Schema Visualizer */}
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
              <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg flex-1 flex flex-col">
                 <h3 className="text-xl font-bold mb-4 text-[var(--color-primary)] flex items-center gap-2">
                   <TerminalSquare size={20} /> Entorno Libre
                 </h3>
                 <p className="text-[var(--color-text-muted)] mb-6 text-sm">
                   Aquí puedes experimentar libremente. Crea tablas, inserta datos y realiza consultas sin validaciones.
                   El estado no se guardará al recargar o cambiar de modo.
                 </p>

                 <div className="flex-1 border rounded-md border-[var(--color-border)] bg-[var(--color-dark-bg)] overflow-hidden flex flex-col">
                    <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-panel)]">
                      <span className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Esquema Actual de Base de Datos</span>
                    </div>
                    <div className="flex-1 overflow-auto p-4 flex flex-col gap-4">
                      {schemaInfo.length === 0 ? (
                        <div className="text-[var(--color-text-muted)] italic text-sm">No hay tablas creadas aún. ¡Crea una!</div>
                      ) : (
                        schemaInfo.map(t => (
                          <div key={t.tableName} className="border border-[var(--color-border)] rounded-md p-3 bg-[var(--color-dark-panel)]">
                             <div className="font-bold text-[var(--color-primary)] mb-2 border-b border-[var(--color-border)] pb-1">{t.tableName}</div>
                             <ul className="text-sm text-[var(--color-text-main)] font-mono space-y-1">
                               {t.columns.map((c, i) => (
                                 <li key={i}>• {c}</li>
                               ))}
                             </ul>
                          </div>
                        ))
                      )}
                    </div>
                 </div>
              </div>
            )}

            {/* Visualizador de esquemas también disponible en modo learning (simplificado) */}
            {mode === 'learning' && schemaInfo.length > 0 && (
               <div className="bg-[var(--color-dark-panel)] p-4 rounded-lg border border-[var(--color-border)] shadow-md">
                 <h4 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">Esquema Disponible</h4>
                 <div className="flex flex-wrap gap-2">
                   {schemaInfo.map(t => (
                      <span key={t.tableName} className="px-2 py-1 bg-[var(--color-dark-bg)] text-[var(--color-primary)] text-xs rounded border border-[var(--color-primary)]/30 font-mono" title={t.columns.join(', ')}>
                         {t.tableName}
                      </span>
                   ))}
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
