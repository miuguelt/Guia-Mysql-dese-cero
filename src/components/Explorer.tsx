import { useState, useEffect } from 'react';
import { useDatabase } from '../hooks/useDatabase';
import { SQLEditor } from './SQLEditor';
import { ResultsTable } from './ResultsTable';
import type { QueryResults } from '../types';

export function Explorer() {
  const { isReady, error: dbError, execQuery, loadFromLocalStorage, saveToLocalStorage } = useDatabase();
  const [query, setQuery] = useState("-- Explorador libre: Crea tablas, inserta datos, etc.\n-- Los datos se mantendrán mientras no recargues o guardes.\n");
  const [results, setResults] = useState<QueryResults[] | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);

  // Load from local storage on mount (when DB is ready)
  useEffect(() => {
    if (isReady) {
      loadFromLocalStorage();
    }
  }, [isReady, loadFromLocalStorage]);

  const handleRunQuery = () => {
    if (!isReady) return;
    const userRes = execQuery(query);

    if (!userRes && dbError) {
      setResults(null);
      setQueryError(dbError);
      return;
    }

    setResults(userRes);
    setQueryError(null);

    // Auto-save on every query
    saveToLocalStorage();
  };

  return (
    <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
      <div className="flex flex-col gap-6 overflow-y-auto pr-2">
        <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg">
          <h3 className="text-xl font-bold mb-4 text-[var(--color-primary)]">Explorador Libre</h3>
          <p className="text-[var(--color-text-main)] whitespace-pre-wrap leading-relaxed text-base mb-4">
            Bienvenido al explorador libre. Aquí puedes escribir cualquier sentencia SQL, crear tus propias tablas, insertar datos y practicar sin restricciones de validación.
          </p>
          <div className="bg-[var(--color-dark-bg)] p-4 rounded-md border-l-4 border-[var(--color-primary)] shadow-inner text-sm text-[var(--color-text-muted)]">
            <p><strong>Tips:</strong></p>
            <ul className="list-disc ml-5 mt-2 space-y-1">
              <li>Puedes ejecutar múltiples sentencias separadas por punto y coma (;)</li>
              <li>Prueba crear una tabla de ejemplo: <code>CREATE TABLE usuarios (id INTEGER, nombre TEXT);</code></li>
              <li>Tus datos se guardan automáticamente en tu navegador.</li>
            </ul>
          </div>
        </div>
      </div>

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
            <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">Resultados</span>
          </div>
          <div className="flex-1 overflow-auto p-4 bg-[var(--color-dark-bg)]">
            <ResultsTable results={results} error={queryError} />
          </div>
        </div>
      </div>
    </div>
  );
}
