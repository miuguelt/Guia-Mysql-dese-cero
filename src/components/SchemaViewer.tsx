import { useEffect, useState } from 'react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null, error: string | null };
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string, type: string, pk: number }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    // 1. Get all tables
    const tableRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    if (!tableRes.results || tableRes.results.length === 0) {
      setSchema([]);
      return;
    }

    const tables = tableRes.results[0].values.map((v: any[]) => v[0] as string);
    const newSchema: TableSchema[] = [];

    // 2. Get columns for each table
    for (const tableName of tables) {
      const colRes = execQuery(`PRAGMA table_info("${tableName}");`);
      if (colRes.results && colRes.results.length > 0) {
        const columns = colRes.results[0].values.map((col: any[]) => ({
          name: col[1] as string,
          type: col[2] as string,
          pk: col[5] as number
        }));
        newSchema.push({ name: tableName, columns });
      } else {
        newSchema.push({ name: tableName, columns: [] });
      }
    }

    setSchema(newSchema);
  }, [execQuery, lastRun]);

  if (schema.length === 0) {
    return (
      <div className="text-sm text-[var(--color-text-muted)] italic">
        No hay tablas creadas en la base de datos.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {schema.map(table => (
        <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden bg-[var(--color-dark-bg)] shadow-sm">
          <div className="bg-[var(--color-primary)]/10 px-3 py-2 border-b border-[var(--color-border)] flex items-center justify-between">
            <span className="font-bold text-[var(--color-primary)] text-sm">{table.name}</span>
          </div>
          <ul className="divide-y divide-[var(--color-border)]/50 text-xs">
            {table.columns.map(col => (
              <li key={col.name} className="px-3 py-1.5 flex justify-between items-center hover:bg-[var(--color-dark-panel)]/50">
                <span className="flex items-center gap-1">
                  {col.pk > 0 && <span className="text-yellow-500 font-bold" title="Primary Key">🔑</span>}
                  <span className="text-[var(--color-text-main)] font-medium">{col.name}</span>
                </span>
                <span className="text-[var(--color-text-muted)] uppercase tracking-wider text-[10px]">{col.type}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
