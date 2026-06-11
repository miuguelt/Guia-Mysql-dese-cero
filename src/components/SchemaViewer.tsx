import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';
import { Database } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null, error: string | null };
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  useEffect(() => {
    // We can run this effect synchronously because the parent has already triggered the async render chain
    const updateSchema = () => {
      // Lee sqlite_master para encontrar las tablas
      const { results } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");

      if (!results || results.length === 0 || !results[0].values) {
        setSchemas([]);
        return;
      }

      const tables = results[0].values.map(row => row[0] as string);
      const newSchemas: TableSchema[] = [];

      // Por cada tabla, lee la estructura con PRAGMA table_info
      for (const table of tables) {
        // Use parameterization in real backend, but here it's client-side controlled
        const { results: colResults } = execQuery(`PRAGMA table_info("${table}")`);
        if (colResults && colResults.length > 0 && colResults[0].values) {
          const columns = colResults[0].values.map(row => ({
            name: row[1] as string,
            type: row[2] as string
          }));
          newSchemas.push({ name: table, columns });
        } else {
          newSchemas.push({ name: table, columns: [] });
        }
      }

      setSchemas(newSchemas);
    };

    updateSchema();
  }, [execQuery, lastRun]);

  if (schemas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-muted)] gap-2">
        <Database size={32} className="opacity-20" />
        <span className="text-sm">Base de datos vacía</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-2">
      {schemas.map((schema) => (
        <div key={schema.name} className="border border-[var(--color-border)] rounded bg-[var(--color-dark-bg)] overflow-hidden">
          <div className="bg-[var(--color-primary)]/10 px-3 py-2 border-b border-[var(--color-border)] flex items-center gap-2">
            <Database size={14} className="text-[var(--color-primary)]" />
            <span className="font-mono text-sm font-bold text-[var(--color-primary)]">{schema.name}</span>
          </div>
          <div className="p-2">
            {schema.columns.length > 0 ? (
              <ul className="flex flex-col gap-1">
                {schema.columns.map((col, idx) => (
                  <li key={idx} className="flex justify-between items-center text-xs font-mono px-1">
                    <span className="text-[var(--color-text-main)]">{col.name}</span>
                    <span className="text-[var(--color-text-muted)] opacity-70">{col.type}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <span className="text-xs text-[var(--color-text-muted)] italic">Sin columnas</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
