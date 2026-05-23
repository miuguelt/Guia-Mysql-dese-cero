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
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    // Get all user tables
    const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

    if (!res.results || res.results.length === 0 || res.results[0].values.length === 0) {
      setSchema([]);
      return;
    }

    const tables = res.results[0].values.map((row) => row[0] as string);
    const newSchema: TableSchema[] = [];

    for (const table of tables) {
      const tableInfoRes = execQuery(`PRAGMA table_info("${table}");`);
      if (tableInfoRes.results && tableInfoRes.results.length > 0) {
        const columns = tableInfoRes.results[0].values.map((row) => ({
          name: row[1] as string,
          type: row[2] as string,
        }));
        newSchema.push({ name: table, columns });
      } else {
        newSchema.push({ name: table, columns: [] });
      }
    }

    setSchema(newSchema);
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg mt-6">
      <div className="flex items-center gap-2 mb-4">
        <Database size={20} className="text-[var(--color-primary)]" />
        <h3 className="text-xl font-bold text-[var(--color-primary)]">Esquema de la Base de Datos</h3>
      </div>

      {schema.length === 0 ? (
        <p className="text-[var(--color-text-muted)] italic">No hay tablas creadas aún.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {schema.map((table) => (
            <div key={table.name} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-panel)] px-4 py-2 border-b border-[var(--color-border)] flex items-center gap-2">
                <Table size={16} className="text-[var(--color-text-muted)]" />
                <span className="font-semibold text-sm">{table.name}</span>
              </div>
              <div className="p-3">
                {table.columns.length === 0 ? (
                  <p className="text-xs text-[var(--color-text-muted)] italic">Sin columnas</p>
                ) : (
                  <ul className="flex flex-col gap-1">
                    {table.columns.map((col) => (
                      <li key={col.name} className="text-xs flex items-center justify-between">
                        <span className="text-[var(--color-text-main)]">{col.name}</span>
                        <span className="text-[var(--color-text-muted)] font-mono">{col.type}</span>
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
