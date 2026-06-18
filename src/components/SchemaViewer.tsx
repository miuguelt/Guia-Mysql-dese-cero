import { useState, useEffect } from 'react';
import { Database } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  lastRun: number;
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<{ [table: string]: string[] }>({});

  useEffect(() => {
    let active = true;

    setTimeout(() => {
      if (!active) return;
      try {
        const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
        if (!res || res.length === 0) {
          setSchema({});
          return;
        }

        const tables = res[0].values.map(v => String(v[0]));
        const newSchema: { [table: string]: string[] } = {};

        for (const table of tables) {
          const columnsRes = execQuery(`PRAGMA table_info("${table}");`);
          if (columnsRes && columnsRes.length > 0) {
            const cols = columnsRes[0].values.map(row => String(row[1]));
            newSchema[table] = cols;
          } else {
            newSchema[table] = [];
          }
        }

        setSchema(newSchema);
      } catch (err) {
        console.error("Error reading schema:", err);
        setSchema({});
      }
    }, 0);

    return () => {
      active = false;
    };
  }, [execQuery, lastRun]);

  const tables = Object.keys(schema);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg h-full overflow-y-auto">
      <div className="flex items-center gap-2 mb-6">
        <Database className="text-[var(--color-primary)]" size={24} />
        <h3 className="text-xl font-bold text-[var(--color-text-main)]">Esquema Actual</h3>
      </div>

      {tables.length === 0 ? (
        <p className="text-[var(--color-text-muted)] text-sm">La base de datos está vacía. ¡Ejecuta CREATE TABLE para empezar!</p>
      ) : (
        <div className="flex flex-col gap-4">
          {tables.map(table => (
            <div key={table} className="border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-bg)] px-3 py-2 border-b border-[var(--color-border)] font-semibold text-[var(--color-text-main)] flex items-center justify-between">
                <span>{table}</span>
                <span className="text-xs text-[var(--color-text-muted)] font-normal">{schema[table].length} cols</span>
              </div>
              <ul className="bg-[var(--color-dark-panel)] divide-y divide-[var(--color-border)]">
                {schema[table].map(col => (
                  <li key={col} className="px-3 py-1.5 text-sm text-[var(--color-text-muted)] flex items-center before:content-['•'] before:mr-2 before:text-[var(--color-primary)]">
                    {col}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
