import { useState, useEffect } from 'react';
import type { Database } from 'sql.js';
import { Database as DatabaseIcon, Table as TableIcon } from 'lucide-react';

interface SchemaViewerProps {
  db: Database | null;
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ db, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    if (!db) return;

    try {
      const tablesRes = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (tablesRes.length === 0) {
        setSchema([]);
        return;
      }

      const tableNames = tablesRes[0].values.map((v) => v[0] as string);
      const newSchema: TableSchema[] = [];

      for (const tableName of tableNames) {
        const infoRes = db.exec(`PRAGMA table_info("${tableName}");`);
        if (infoRes.length > 0) {
          const columns = infoRes[0].values.map((v) => ({
            name: v[1] as string,
            type: v[2] as string,
          }));
          newSchema.push({ name: tableName, columns });
        }
      }

      setSchema(newSchema);
    } catch (err) {
      console.error("Error reading schema:", err);
    }
  }, [db, lastRun]);

  if (!db || schema.length === 0) {
    return (
      <div className="p-4 bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)] text-[var(--color-text-muted)] text-sm flex flex-col items-center justify-center gap-2 h-full min-h-[150px]">
        <DatabaseIcon size={32} className="opacity-50" />
        <p>No hay tablas en la base de datos.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider flex items-center gap-2">
        <DatabaseIcon size={16} />
        Esquema de la Base de Datos
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {schema.map((table) => (
          <div key={table.name} className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md overflow-hidden shadow-sm">
            <div className="px-3 py-2 bg-[var(--color-dark-bg)] border-b border-[var(--color-border)] flex items-center gap-2 font-semibold text-sm text-[var(--color-primary)]">
              <TableIcon size={14} />
              {table.name}
            </div>
            <div className="p-0">
              <table className="w-full text-xs text-left">
                <tbody>
                  {table.columns.map((col) => (
                    <tr key={col.name} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-dark-bg)]">
                      <td className="px-3 py-1.5 font-mono text-[var(--color-text-main)]">{col.name}</td>
                      <td className="px-3 py-1.5 font-mono text-[var(--color-text-muted)] text-right">{col.type}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
