import { useState, useEffect } from 'react';
import { Database } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
  refreshTrigger: number;
}

import { type QueryResults } from '../types';

export function SchemaViewer({ execQuery, refreshTrigger }: SchemaViewerProps) {
  const [schema, setSchema] = useState<{ table: string; columns: { name: string; type: string }[] }[]>([]);

  useEffect(() => {
    try {
      // 1. Get all tables
      const { results: tablesRes } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (!tablesRes || tablesRes.length === 0) {
        setSchema([]);
        return;
      }

      const tables = tablesRes[0].values.map((v) => v[0] as string);

      // 2. Get columns for each table
      const fullSchema = tables.map((table: string) => {
        const { results: columnsRes } = execQuery(`PRAGMA table_info('${table}');`);
        let columns: { name: string; type: string }[] = [];
        if (columnsRes && columnsRes.length > 0) {
           columns = columnsRes[0].values.map((v) => ({
             name: v[1] as string,
             type: v[2] as string
           }));
        }
        return { table, columns };
      });

      setSchema(fullSchema);
    } catch (err) {
      console.error("Failed to load schema", err);
      setSchema([]);
    }
  }, [execQuery, refreshTrigger]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-4 rounded-md border border-[var(--color-border)] shadow-md mt-4 overflow-auto max-h-[300px]">
      <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-4 flex items-center gap-2">
        <Database size={16} /> Schema Database
      </h3>
      {schema.length === 0 ? (
        <p className="text-sm text-[var(--color-text-muted)]">No tables found. Create some!</p>
      ) : (
        <div className="flex flex-col gap-4">
          {schema.map(({ table, columns }) => (
            <div key={table} className="border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-bg)] px-3 py-1.5 font-semibold text-sm border-b border-[var(--color-border)] text-[var(--color-primary)]">
                {table}
              </div>
              <ul className="bg-[var(--color-dark-panel)] divide-y divide-[var(--color-border)]">
                {columns.map(col => (
                  <li key={col.name} className="px-3 py-1.5 text-sm flex justify-between">
                    <span className="text-[var(--color-text-main)]">{col.name}</span>
                    <span className="text-[var(--color-text-muted)] text-xs">{col.type}</span>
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
