import { useEffect, useState } from 'react';
import type { Database } from 'sql.js';
import { Database as DatabaseIcon, Table2, Columns } from 'lucide-react';

interface SchemaViewerProps {
  db: Database | null;
  refreshTrigger?: number; // Prop to trigger re-fetches when db changes
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ db, refreshTrigger = 0 }: SchemaViewerProps) {
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  useEffect(() => {
    if (!db) return;

    try {
      // 1. Get all tables
      const tablesRes = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (tablesRes.length === 0 || !tablesRes[0].values) {
        setSchemas([]);
        return;
      }

      const tables = tablesRes[0].values.map(row => row[0] as string);

      // 2. For each table, get its columns
      const detailedSchemas: TableSchema[] = tables.map(tableName => {
        const columnsRes = db.exec(`PRAGMA table_info("${tableName}");`);
        const columns = columnsRes.length > 0 && columnsRes[0].values
          ? columnsRes[0].values.map(col => ({
              name: col[1] as string,
              type: col[2] as string
            }))
          : [];

        return {
          name: tableName,
          columns
        };
      });

      setSchemas(detailedSchemas);
    } catch (err) {
      console.error("Error reading schema:", err);
      setSchemas([]);
    }
  }, [db, refreshTrigger]);

  if (!db) return null;

  return (
    <div className="flex flex-col h-full bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)]">
        <DatabaseIcon size={18} className="text-[var(--color-primary)]" />
        <span className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Esquema de Base de Datos</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {schemas.length === 0 ? (
          <div className="text-center text-[var(--color-text-muted)] py-8 italic text-sm">
            La base de datos está vacía. Intenta crear una tabla.
          </div>
        ) : (
          schemas.map(table => (
            <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden shadow-sm">
              <div className="bg-[var(--color-dark-bg)] px-3 py-2 flex items-center gap-2 border-b border-[var(--color-border)]">
                <Table2 size={16} className="text-[var(--color-primary)]" />
                <h4 className="font-semibold text-sm">{table.name}</h4>
              </div>
              <div className="bg-[var(--color-dark-panel)] p-2">
                <div className="flex flex-col gap-1">
                  {table.columns.map(col => (
                    <div key={col.name} className="flex items-center justify-between px-2 py-1 text-xs rounded hover:bg-[var(--color-dark-bg)]">
                      <div className="flex items-center gap-2">
                        <Columns size={12} className="text-[var(--color-text-muted)]" />
                        <span>{col.name}</span>
                      </div>
                      <span className="text-[var(--color-text-muted)] font-mono text-[10px] uppercase bg-[var(--color-dark-bg)] px-1.5 py-0.5 rounded">
                        {col.type || 'UNKNOWN'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
