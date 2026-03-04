import { useState } from 'react';
import { useDatabase } from '../hooks/useDatabase';
import { SQLEditor } from './SQLEditor';
import { ResultsTable } from './ResultsTable';
import { Play } from 'lucide-react';
import { motion } from 'framer-motion';

export function FreeExplore() {
  const { isReady, error: dbError, execRawQuery } = useDatabase();
  const [query, setQuery] = useState("-- Escribe tu código SQL libremente aquí\n-- Puedes crear tablas, insertar datos y hacer consultas.\n\nCREATE TABLE mascotas (id INTEGER PRIMARY KEY, nombre TEXT);\nINSERT INTO mascotas (nombre) VALUES ('Firulais');\nSELECT * FROM mascotas;");
  const [results, setResults] = useState<any[] | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);

  const handleRunQuery = () => {
    if (!isReady) return;

    const { results: res, err } = execRawQuery(query);
    if (!res) {
      setResults(null);
      setQueryError(err);
      return;
    }

    setResults(res);
    setQueryError(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col h-full gap-4 w-full"
    >
      <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] p-4 rounded-md shadow-md flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-[var(--color-primary)]">Modo Explorador Libre</h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            En este modo no hay validaciones. Escribe las consultas SQL que desees. Las tablas creadas en los niveles no están disponibles aquí a menos que las crees.
          </p>
        </div>
        <button
          onClick={handleRunQuery}
          className="flex items-center gap-2 px-6 py-2 bg-[var(--color-primary)] text-white rounded-md hover:bg-emerald-600 transition-colors shadow-md font-semibold"
        >
          <Play size={18} fill="currentColor" />
          Ejecutar
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-0">
        <div className="h-full shadow-lg rounded-md overflow-hidden border border-[var(--color-border)]">
          <SQLEditor
            query={query}
            onChange={(v) => setQuery(v || "")}
            onRun={handleRunQuery}
          />
        </div>

        <div className="h-full flex flex-col bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)]">
            <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">Resultados</span>
          </div>
          <div className="flex-1 overflow-auto p-4 bg-[var(--color-dark-bg)]">
            <ResultsTable results={results} error={queryError} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
