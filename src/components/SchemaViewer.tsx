import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null, error: string | null };
  lastRun: number;
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<{ table: string; columns: string[] }[]>([]);

  useEffect(() => {
    // Read sqlite_master to get all user tables
    const { results } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    if (results && results.length > 0) {
      const tables = results[0].values.map(v => v[0] as string);

      const newSchema = tables.map(table => {
        // Read PRAGMA table_info to get columns for each table
        const { results: tableInfo } = execQuery(`PRAGMA table_info("${table}");`);
        let columns: string[] = [];
        if (tableInfo && tableInfo.length > 0) {
           // PRAGMA table_info returns: cid, name, type, notnull, dflt_value, pk
           columns = tableInfo[0].values.map(v => `${v[1]} (${v[2]})`);
        }
        return { table, columns };
      });
      setSchema(newSchema);
    } else {
      setSchema([]);
    }
  }, [execQuery, lastRun]);

  if (schema.length === 0) {
    return (
      <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md p-4 text-[var(--color-text-muted)] italic text-sm">
        No hay tablas en la base de datos.
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md p-4 flex flex-col gap-4 overflow-y-auto">
      <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Esquema de la Base de Datos</h3>
      <div className="flex flex-col gap-3">
        {schema.map(({ table, columns }) => (
          <div key={table} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md overflow-hidden">
            <div className="bg-[var(--color-primary)]/10 px-3 py-1.5 border-b border-[var(--color-border)]">
              <span className="font-semibold text-[var(--color-primary)] text-sm">{table}</span>
            </div>
            <div className="px-3 py-2 flex flex-col gap-1">
              {columns.map(col => (
                <div key={col} className="text-xs text-[var(--color-text-main)] flex items-center gap-2 before:content-['•'] before:text-[var(--color-text-muted)]">
                  {col}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
