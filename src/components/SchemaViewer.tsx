import { useState, useEffect } from 'react';
import { Database } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  lastRun: number;
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ lastRun, execQuery }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    const { results, error } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

    if (error || !results || results.length === 0) {
      setSchema([]);
      return;
    }

    const tables = results[0].values.map(row => row[0] as string);
    const newSchema: TableSchema[] = [];

    tables.forEach(tableName => {
      const { results: colResults } = execQuery(`PRAGMA table_info("${tableName}");`);
      if (colResults && colResults.length > 0) {
        const columns = colResults[0].values.map(row => ({
          name: row[1] as string,
          type: row[2] as string
        }));
        newSchema.push({ name: tableName, columns });
      }
    });

    setSchema(newSchema);
  }, [lastRun, execQuery]);

  if (schema.length === 0) {
    return (
      <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg mt-6">
        <div className="flex items-center gap-2 mb-4 text-[var(--color-text-muted)]">
          <Database size={20} />
          <h3 className="text-lg font-bold">Esquema de la Base de Datos</h3>
        </div>
        <p className="text-sm text-[var(--color-text-muted)] italic">No hay tablas creadas aún. Ejecuta un CREATE TABLE para empezar.</p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg mt-6 overflow-hidden flex flex-col max-h-[400px]">
      <div className="flex items-center gap-2 mb-4 text-[var(--color-primary)] shrink-0">
        <Database size={20} />
        <h3 className="text-lg font-bold">Esquema de la Base de Datos</h3>
      </div>
      <div className="overflow-y-auto pr-2 flex-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schema.map(table => (
            <div key={table.name} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-border)]/50 px-3 py-2 font-mono text-sm font-bold text-[var(--color-text-main)] border-b border-[var(--color-border)]">
                {table.name}
              </div>
              <ul className="p-2 divide-y divide-[var(--color-border)]/50">
                {table.columns.map(col => (
                  <li key={col.name} className="flex justify-between py-1 px-2 text-xs font-mono">
                    <span className="text-[var(--color-text-main)]">{col.name}</span>
                    <span className="text-[var(--color-primary)] opacity-80">{col.type}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
