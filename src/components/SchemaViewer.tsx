import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';
import { Database } from 'lucide-react';

interface SchemaViewerProps {
  lastRun: number;
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
}

interface TableSchema {
  name: string;
  columns: { cid: number; name: string; type: string; notnull: number; dflt_value: any; pk: number }[];
}

export function SchemaViewer({ lastRun, execQuery }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    let active = true;
    setTimeout(() => {
      if (!active) return;
      const { results: tablesRes } = execQuery("SELECT name FROM sqlite_master WHERE type='table';");
      const newSchema: TableSchema[] = [];

      if (tablesRes && tablesRes.length > 0 && tablesRes[0].values) {
        tablesRes[0].values.forEach((row) => {
          const tableName = row[0] as string;
          if (!tableName.startsWith('sqlite_')) {
            const { results: colRes } = execQuery(`PRAGMA table_info("${tableName}");`);
            if (colRes && colRes.length > 0) {
              const columns = colRes[0].values.map((col: any[]) => ({
                cid: col[0] as number,
                name: col[1] as string,
                type: col[2] as string,
                notnull: col[3] as number,
                dflt_value: col[4],
                pk: col[5] as number,
              }));
              newSchema.push({ name: tableName, columns });
            }
          }
        });
      }
      setSchema(newSchema);
    }, 0);
    return () => { active = false; };
  }, [lastRun, execQuery]);

  if (schema.length === 0) {
    return (
      <div className="text-[var(--color-text-muted)] text-sm italic p-4">
        No hay tablas en la base de datos.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4 overflow-y-auto">
      <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase flex items-center gap-2">
        <Database size={16} /> Esquema Actual
      </h3>
      {schema.map((table) => (
        <div key={table.name} className="border border-[var(--color-border)] rounded-md bg-[var(--color-dark-bg)] overflow-hidden">
          <div className="bg-[var(--color-dark-panel)] px-3 py-2 font-mono text-sm font-bold border-b border-[var(--color-border)] text-[var(--color-primary)]">
            {table.name}
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--color-dark-panel)]/50 text-[var(--color-text-muted)]">
              <tr>
                <th className="px-3 py-1 font-medium">Columna</th>
                <th className="px-3 py-1 font-medium">Tipo</th>
                <th className="px-3 py-1 font-medium text-center">PK</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]/50">
              {table.columns.map((col) => (
                <tr key={col.name}>
                  <td className="px-3 py-1.5 font-mono">{col.name}</td>
                  <td className="px-3 py-1.5 text-[var(--color-text-muted)]">{col.type}</td>
                  <td className="px-3 py-1.5 text-center">
                    {col.pk === 1 && <span className="text-[var(--color-success)] text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--color-success)]/10">PK</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
