import { useEffect, useState } from 'react';
import type { Database } from 'sql.js';
import { Database as DbIcon, Table as TableIcon, LayoutList } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  db: Database | null;
  lastRun: number;
}

interface Column {
  name: string;
  type: string;
}

interface Table {
  name: string;
  columns: Column[];
}

export function SchemaViewer({ db, lastRun }: SchemaViewerProps) {
  const [tables, setTables] = useState<Table[]>([]);

  useEffect(() => {
    if (!db) return;

    try {
      // Get all user tables
      const tableQuery = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';") as QueryResults[];

      if (!tableQuery || tableQuery.length === 0) {
        setTables([]);
        return;
      }

      const tableNames = tableQuery[0].values.map((v: any[]) => v[0] as string);

      const schemaData: Table[] = [];

      for (const name of tableNames) {
        const pragma = db.exec(`PRAGMA table_info("${name}");`) as QueryResults[];
        if (pragma && pragma.length > 0) {
          const cols: Column[] = pragma[0].values.map((v: any[]) => ({
            name: v[1] as string,
            type: v[2] as string
          }));
          schemaData.push({ name, columns: cols });
        }
      }

      setTables(schemaData);
    } catch (err) {
      console.error("Error reading schema:", err);
    }
  }, [db, lastRun]);

  if (!tables.length) {
    return (
      <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg p-6 flex flex-col items-center justify-center text-[var(--color-text-muted)] h-full min-h-[200px]">
        <DbIcon size={48} className="mb-4 opacity-20" />
        <p>No hay tablas en la base de datos.</p>
        <p className="text-sm mt-2 opacity-70">Usa CREATE TABLE para crear una.</p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg overflow-hidden h-full flex flex-col">
      <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)] flex items-center gap-2">
        <LayoutList size={18} className="text-[var(--color-text-muted)]" />
        <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">Esquema Actual</span>
      </div>
      <div className="flex-1 overflow-auto p-4 flex flex-col gap-4">
        {tables.map(table => (
          <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
            <div className="bg-[var(--color-dark-bg)] px-3 py-2 flex items-center gap-2 border-b border-[var(--color-border)]">
              <TableIcon size={16} className="text-[var(--color-primary)]" />
              <span className="font-mono text-sm font-bold">{table.name}</span>
            </div>
            <div className="bg-[var(--color-dark-panel)] p-2">
              <table className="w-full text-xs text-left">
                <tbody>
                  {table.columns.map((col, idx) => (
                    <tr key={idx} className="border-b border-[var(--color-border)]/50 last:border-0">
                      <td className="py-1 px-2 font-mono text-[var(--color-text-main)]">{col.name}</td>
                      <td className="py-1 px-2 font-mono text-[var(--color-text-muted)] text-right">{col.type}</td>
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
