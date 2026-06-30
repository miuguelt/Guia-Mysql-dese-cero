import { useEffect, useState } from 'react';
import type { QueryResults } from '../types';
import { Database } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  lastRun: number;
}

interface ColumnInfo {
  name: string;
  type: string;
}

interface TableInfo {
  name: string;
  columns: ColumnInfo[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableInfo[]>([]);

  useEffect(() => {
    try {
      // Get all user tables
      const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (!tablesRes || tablesRes.length === 0) {
        setSchema([]);
        return;
      }

      const tables: TableInfo[] = [];
      const tableNames = tablesRes[0].values.map(row => row[0] as string);

      for (const name of tableNames) {
        const colsRes = execQuery(`PRAGMA table_info("${name}");`);
        if (colsRes && colsRes.length > 0) {
          const columns = colsRes[0].values.map(row => ({
            name: row[1] as string,
            type: row[2] as string
          }));
          tables.push({ name, columns });
        }
      }
      setSchema(tables);
    } catch (err) {
      console.error("Error reading schema:", err);
      setSchema([]);
    }
  }, [execQuery, lastRun]);

  if (schema.length === 0) {
    return null;
  }

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md p-4 mt-4 shadow-sm">
      <h4 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-3 flex items-center gap-2">
        <Database size={16} /> Esquema de la Base de Datos
      </h4>
      <div className="flex flex-wrap gap-4">
        {schema.map(table => (
          <div key={table.name} className="border border-[var(--color-border)] bg-[var(--color-dark-bg)] rounded overflow-hidden text-sm w-48 shrink-0">
            <div className="bg-[var(--color-primary)]/20 px-3 py-1 font-semibold text-[var(--color-primary)] border-b border-[var(--color-border)]">
              {table.name}
            </div>
            <div className="p-2 flex flex-col gap-1">
              {table.columns.map(col => (
                <div key={col.name} className="flex justify-between text-xs">
                  <span className="font-mono text-[var(--color-text-main)]">{col.name}</span>
                  <span className="text-[var(--color-text-muted)] lowercase">{col.type}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
