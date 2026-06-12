import { useState, useEffect } from 'react';
import { Database } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null, error: string | null };
  lastRun: number;
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<{table: string, columns: string[]}[]>([]);

  useEffect(() => {
    let isActive = true;
    setTimeout(() => {
      if (!isActive) return;
      try {
        const { results: tablesRes } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

        if (tablesRes && tablesRes.length > 0 && tablesRes[0].values) {
          const tables = tablesRes[0].values.map(v => String(v[0]));

          const newSchema = [];
          for (const table of tables) {
            const { results: colsRes } = execQuery(`PRAGMA table_info("${table}");`);
            if (colsRes && colsRes.length > 0 && colsRes[0].values) {
              const columns = colsRes[0].values.map(v => `${v[1]} (${v[2]})`);
              newSchema.push({ table, columns });
            }
          }
          setSchema(newSchema);
        } else {
          setSchema([]);
        }
      } catch (e) {
        console.error("Error loading schema:", e);
        setSchema([]);
      }
    }, 0);

    return () => {
      isActive = false;
    };
  }, [execQuery, lastRun]);

  if (schema.length === 0) {
    return (
      <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md p-4 text-[var(--color-text-muted)] text-sm shadow-md">
        <div className="flex items-center gap-2 mb-2">
          <Database size={16} />
          <span className="font-semibold uppercase tracking-wider text-xs">Esquema Actual</span>
        </div>
        <p>No hay tablas creadas. Usa CREATE TABLE para empezar.</p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md p-4 text-[var(--color-text-main)] shadow-md overflow-y-auto max-h-[300px]">
      <div className="flex items-center gap-2 mb-4">
        <Database size={16} className="text-[var(--color-primary)]" />
        <span className="font-semibold uppercase tracking-wider text-xs text-[var(--color-text-muted)]">Esquema Actual</span>
      </div>

      <div className="flex flex-col gap-4">
        {schema.map((item) => (
          <div key={item.table} className="border border-[var(--color-border)] rounded overflow-hidden">
            <div className="bg-[var(--color-dark-bg)] px-3 py-1.5 border-b border-[var(--color-border)] font-mono text-sm font-bold text-[var(--color-primary)]">
              {item.table}
            </div>
            <div className="bg-[var(--color-dark-panel)] px-3 py-2 flex flex-col gap-1">
              {item.columns.map((col, idx) => (
                <div key={idx} className="font-mono text-xs text-[var(--color-text-muted)] flex items-center before:content-['•'] before:mr-2 before:text-[var(--color-border)]">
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
