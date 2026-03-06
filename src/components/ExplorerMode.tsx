import { useState, useEffect } from 'react';
import { useDatabase } from '../hooks/useDatabase';
import { SQLEditor } from './SQLEditor';
import { ResultsTable } from './ResultsTable';
import type { QueryResults } from '../types';

export function ExplorerMode() {
  const { isReady, error: dbError, execQuery, loadSeed } = useDatabase();
  const [query, setQuery] = useState("-- Escribe tu código SQL libremente aquí\n-- Puedes crear tablas, insertar datos y hacer consultas.\n\nCREATE TABLE empleados (id INTEGER PRIMARY KEY, nombre TEXT, salario REAL);\nINSERT INTO empleados (nombre, salario) VALUES ('Ana', 3000), ('Carlos', 4000);\nSELECT * FROM empleados;\n");
  const [results, setResults] = useState<QueryResults[] | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);

  useEffect(() => {
    if (isReady) {
      // Initialize an empty database, though useDatabase already does that.
      // We don't need a specific seed for free mode, it starts empty unless we seed it.
      // But let's leave it empty so they can run their own CREATE TABLE.
    }
  }, [isReady]);

  const handleRunQuery = () => {
    if (!query.trim()) return;

    // We execute the full script
    const userRes = execQuery(query);

    if (userRes) {
      // In SQLite WebAssembly, a script might have multiple statements.
      // It returns the results of the *last* statement that returns rows.
      // We'll show those results.
      setResults(userRes);
      setQueryError(null);
    } else {
      setResults(null);
      setQueryError(dbError);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 p-6">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-[var(--color-primary)]">Modo Explorador Libre</h2>
        <p className="text-[var(--color-text-muted)] mt-1">
          Un entorno seguro para experimentar. Crea tus propias tablas, inserta datos y prueba consultas complejas sin restricciones.
        </p>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
        {/* Left Column: Editor */}
        <div className="flex flex-col h-full min-h-[300px] shadow-lg rounded-md overflow-hidden">
          <SQLEditor
            query={query}
            onChange={(v) => setQuery(v || "")}
            onRun={handleRunQuery}
          />
        </div>

        {/* Right Column: Results */}
        <div className="flex flex-col h-full min-h-[300px] bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg overflow-hidden">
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
