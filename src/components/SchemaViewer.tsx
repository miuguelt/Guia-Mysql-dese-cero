import { useState, useEffect } from 'react';
import { Database, Table } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  lastRun: number;
}

interface TableInfo {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableInfo[]>([]);

  useEffect(() => {
    try {
      const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (!tablesRes || tablesRes.length === 0) {
        setSchema([]);
        return;
      }

      const tables = tablesRes[0].values.map(row => row[0] as string);
      const newSchema: TableInfo[] = [];

      for (const tableName of tables) {
        const infoRes = execQuery(`PRAGMA table_info("${tableName}");`);
        if (infoRes && infoRes.length > 0) {
          const columns = infoRes[0].values.map(row => ({
            name: row[1] as string,
            type: row[2] as string,
          }));
          newSchema.push({ name: tableName, columns });
        }
      }

      setSchema(newSchema);
    } catch (err) {
      console.error("Error loading schema:", err);
    }
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg mt-6">
      <div className="flex items-center gap-2 mb-4">
        <Database size={20} className="text-[var(--color-primary)]" />
        <h3 className="text-xl font-bold text-[var(--color-primary)]">Esquema Actual</h3>
      </div>

      {schema.length === 0 ? (
        <p className="text-[var(--color-text-muted)] text-sm italic">
          La base de datos está vacía. Ejecuta comandos CREATE TABLE para empezar.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {schema.map((table) => (
            <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-bg)] px-3 py-2 flex items-center gap-2 border-b border-[var(--color-border)]">
                <Table size={16} className="text-[var(--color-text-muted)]" />
                <span className="font-semibold text-sm">{table.name}</span>
              </div>
              <div className="p-3 bg-[var(--color-dark-panel)]">
                <ul className="flex flex-col gap-1">
                  {table.columns.map((col, idx) => (
                    <li key={idx} className="flex justify-between text-xs font-mono">
                      <span className="text-[var(--color-text-main)]">{col.name}</span>
                      <span className="text-[var(--color-text-muted)]">{col.type}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
