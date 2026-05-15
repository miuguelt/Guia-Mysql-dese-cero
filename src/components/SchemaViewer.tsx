import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';
import { Database, Table } from 'lucide-react';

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

  useEffect(() => {
    let active = true;

    // Defer the execution to avoid React 19's setState-in-effect issues
    setTimeout(() => {
      if (!active) return;

      const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (!tablesRes.results || tablesRes.results.length === 0) {
        setSchema([]);
        return;
      }

      const tableNames = tablesRes.results[0].values.map(row => String(row[0]));
      const newSchema: TableSchema[] = [];

      for (const tableName of tableNames) {
        const columnsRes = execQuery(`PRAGMA table_info("${tableName}");`);
        if (columnsRes.results && columnsRes.results.length > 0) {
          const columns = columnsRes.results[0].values.map(row => ({
            name: String(row[1]),
            type: String(row[2])
          }));
          newSchema.push({ name: tableName, columns });
        }
      }

      setSchema(newSchema);
    }, 0);

    return () => {
      active = false;
    };
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg h-full flex flex-col">
      <div className="flex items-center gap-2 mb-6 text-[var(--color-primary)]">
        <Database size={24} />
        <h3 className="text-xl font-bold">Esquema de la Base de Datos</h3>
      </div>

      <div className="flex-1 overflow-y-auto pr-2">
        {schema.length === 0 ? (
          <div className="text-[var(--color-text-muted)] text-sm italic p-4 text-center border border-dashed border-[var(--color-border)] rounded-md">
            La base de datos está vacía. Crea una tabla para verla aquí.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {schema.map(table => (
              <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
                <div className="bg-[var(--color-dark-bg)] px-4 py-2 flex items-center gap-2 border-b border-[var(--color-border)]">
                  <Table size={16} className="text-[var(--color-text-muted)]" />
                  <span className="font-bold text-sm">{table.name}</span>
                </div>
                <ul className="divide-y divide-[var(--color-border)]">
                  {table.columns.map((col, idx) => (
                    <li key={idx} className="px-4 py-2 flex justify-between items-center bg-[var(--color-dark-panel)] hover:bg-[var(--color-dark-bg)] transition-colors">
                      <span className="text-sm font-medium text-[var(--color-text-main)]">{col.name}</span>
                      <span className="text-xs text-[var(--color-text-muted)] font-mono">{col.type}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
