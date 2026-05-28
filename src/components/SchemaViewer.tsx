import { useState, useEffect } from 'react';
import { Database, Table } from 'lucide-react';
import type { QueryResults } from '../types';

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
    // We only want to run this if execQuery is provided and lastRun changes
    if (!execQuery) return;

    try {
      // 1. Get all table names
      const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (!tablesRes.results || tablesRes.results.length === 0 || !tablesRes.results[0].values) {
        setSchema([]);
        return;
      }

      const tableNames = tablesRes.results[0].values.map((row: any[]) => row[0] as string);

      // 2. Get info for each table
      const newSchema: TableSchema[] = [];
      for (const tName of tableNames) {
        const infoRes = execQuery(`PRAGMA table_info("${tName}");`);
        if (infoRes.results && infoRes.results.length > 0 && infoRes.results[0].values) {
          const columns = infoRes.results[0].values.map((row: any[]) => ({
            name: row[1] as string,
            type: row[2] as string
          }));
          newSchema.push({ name: tName, columns });
        }
      }

      setSchema(newSchema);
    } catch (e) {
      console.error("Failed to load schema", e);
    }
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg overflow-hidden flex flex-col h-full">
      <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)] flex items-center gap-2">
        <Database size={16} className="text-[var(--color-primary)]" />
        <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">Esquema de la Base de Datos</span>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-4 bg-[var(--color-dark-bg)]">
        {schema.length === 0 ? (
          <div className="text-[var(--color-text-muted)] text-sm italic text-center mt-4">
            No hay tablas en la base de datos.
          </div>
        ) : (
          schema.map(table => (
            <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-panel)] px-3 py-2 flex items-center gap-2 border-b border-[var(--color-border)]">
                <Table size={14} className="text-[var(--color-text-muted)]" />
                <span className="font-mono text-sm font-bold text-[var(--color-text-main)]">{table.name}</span>
              </div>
              <div className="p-0 bg-[var(--color-dark-bg)]">
                <table className="w-full text-left text-xs font-mono">
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {table.columns.map((col, idx) => (
                      <tr key={idx} className="hover:bg-[var(--color-dark-panel)]">
                        <td className="px-3 py-1.5 text-[var(--color-text-main)]">{col.name}</td>
                        <td className="px-3 py-1.5 text-[var(--color-primary)] opacity-80">{col.type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
