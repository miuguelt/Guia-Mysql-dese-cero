import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';
import { Database, Table } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null, error: string | null };
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [tables, setTables] = useState<TableSchema[]>([]);

  useEffect(() => {
    let active = true;
    setTimeout(() => {
      if (!active) return;
      // Buscar tablas del usuario
      const { results } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (results && results.length > 0 && results[0].values) {
        const tableNames = results[0].values.map(row => String(row[0]));

        const schemaData: TableSchema[] = [];

        for (const name of tableNames) {
          const { results: colResults } = execQuery(`PRAGMA table_info("${name}");`);
          if (colResults && colResults.length > 0 && colResults[0].values) {
            const columns = colResults[0].values.map(row => ({
              name: String(row[1]),
              type: String(row[2])
            }));
            schemaData.push({ name, columns });
          } else {
            schemaData.push({ name, columns: [] });
          }
        }
        setTables(schemaData);
      } else {
        setTables([]);
      }
    }, 0);
    return () => { active = false; };
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg mt-6">
      <div className="flex items-center gap-2 mb-4">
        <Database className="text-[var(--color-primary)]" size={24} />
        <h3 className="text-xl font-bold text-[var(--color-primary)]">Esquema Actual</h3>
      </div>

      {tables.length === 0 ? (
        <p className="text-[var(--color-text-muted)] italic">No hay tablas creadas. Usa CREATE TABLE para empezar.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {tables.map(table => (
            <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-bg)] px-4 py-2 border-b border-[var(--color-border)] flex items-center gap-2">
                <Table size={16} className="text-[var(--color-text-muted)]" />
                <span className="font-semibold text-sm">{table.name}</span>
              </div>
              <div className="p-3 bg-[var(--color-dark-panel)]">
                {table.columns.length === 0 ? (
                  <span className="text-xs text-[var(--color-text-muted)]">Sin columnas</span>
                ) : (
                  <ul className="flex flex-col gap-1">
                    {table.columns.map(col => (
                      <li key={col.name} className="flex justify-between text-sm">
                        <span className="text-[var(--color-text-main)]">{col.name}</span>
                        <span className="text-[var(--color-text-muted)] font-mono text-xs">{col.type}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
