import { useState, useEffect } from 'react';
import type { Database } from 'sql.js';

interface SchemaViewerProps {
  db: Database | null;
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ db, lastRun }: SchemaViewerProps) {
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  useEffect(() => {
    if (!db) {
      setSchemas([]);
      return;
    }

    try {
      // Get all tables
      const res = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
      if (res.length === 0) {
        setSchemas([]);
        return;
      }

      const tableNames = res[0].values.map(v => v[0] as string);
      const newSchemas: TableSchema[] = [];

      for (const name of tableNames) {
        const infoRes = db.exec(`PRAGMA table_info("${name}")`);
        if (infoRes.length > 0) {
          const columns = infoRes[0].values.map(v => ({
            name: v[1] as string,
            type: v[2] as string,
          }));
          newSchemas.push({ name, columns });
        }
      }

      setSchemas(newSchemas);
    } catch (err) {
      console.error("Error reading schema:", err);
    }
  }, [db, lastRun]);

  if (!db) return null;

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg overflow-hidden flex flex-col h-full">
      <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)]">
        <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">Esquema Actual</span>
      </div>
      <div className="p-4 overflow-y-auto flex-1 bg-[var(--color-dark-bg)]">
        {schemas.length === 0 ? (
          <div className="text-[var(--color-text-muted)] text-sm italic">
            No hay tablas creadas aún.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {schemas.map(schema => (
              <div key={schema.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
                <div className="bg-[var(--color-primary)]/10 px-3 py-2 border-b border-[var(--color-border)] font-mono text-sm text-[var(--color-primary)] font-bold">
                  {schema.name}
                </div>
                <div className="p-2">
                  {schema.columns.map(col => (
                    <div key={col.name} className="flex justify-between text-xs font-mono py-1 px-1 border-b border-white/5 last:border-0">
                      <span className="text-[var(--color-text-main)]">{col.name}</span>
                      <span className="text-[var(--color-text-muted)]">{col.type}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
