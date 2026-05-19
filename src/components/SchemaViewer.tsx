import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';
import { Database, Table, Columns } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Read tables from sqlite_master
    const { results: masterResults, error: masterError } = execQuery(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';"
    );

    if (masterError) {
      setError(masterError);
      return;
    }

    if (!masterResults || masterResults.length === 0) {
      setSchema([]);
      setError(null);
      return;
    }

    const tables: TableSchema[] = [];

    // For each table, read its columns using PRAGMA table_info
    for (const row of masterResults[0].values) {
      const tableName = row[0] as string;
      const { results: infoResults } = execQuery(`PRAGMA table_info("${tableName}");`);

      const columns = [];
      if (infoResults && infoResults.length > 0) {
        for (const infoRow of infoResults[0].values) {
           // name is at index 1, type is at index 2
           columns.push({ name: infoRow[1] as string, type: infoRow[2] as string });
        }
      }
      tables.push({ name: tableName, columns });
    }

    setSchema(tables);
    setError(null);
  }, [execQuery, lastRun]);

  if (error) {
    return <div className="text-[var(--color-error)] text-sm">Error cargando esquema: {error}</div>;
  }

  if (schema.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-[var(--color-text-muted)] border border-dashed border-[var(--color-border)] rounded-lg bg-[var(--color-dark-bg)]">
         <Database size={32} className="mb-2 opacity-50" />
         <p className="text-sm text-center">La base de datos está vacía. Crea algunas tablas.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {schema.map((table) => (
        <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden bg-[var(--color-dark-bg)] shadow-sm">
          <div className="bg-[var(--color-dark-panel)] px-3 py-2 border-b border-[var(--color-border)] flex items-center gap-2">
             <Table size={16} className="text-[var(--color-primary)]" />
             <span className="font-semibold text-sm">{table.name}</span>
          </div>
          <div className="p-2">
            <ul className="text-sm space-y-1">
              {table.columns.map((col, idx) => (
                <li key={idx} className="flex items-center justify-between text-[var(--color-text-main)] hover:bg-[var(--color-dark-panel)] p-1 rounded px-2">
                  <div className="flex items-center gap-2">
                     <Columns size={14} className="text-[var(--color-text-muted)]" />
                     <span>{col.name}</span>
                  </div>
                  <span className="text-xs text-[var(--color-text-muted)] font-mono">{col.type}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}
