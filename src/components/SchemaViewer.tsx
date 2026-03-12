import { useEffect, useState } from 'react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  refreshTrigger?: number;
}

export function SchemaViewer({ execQuery, refreshTrigger = 0 }: SchemaViewerProps) {
  const [schema, setSchema] = useState<{ tableName: string; columns: { cid: number; name: string; type: string; dflt_value: any; notnull: number; pk: number }[] }[]>([]);

  useEffect(() => {
    // 1. Get all tables
    const tableRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");

    if (!tableRes || tableRes.length === 0) {
      setSchema([]);
      return;
    }

    const tables = tableRes[0].values.map(row => row[0]);
    const newSchema = [];

    // 2. For each table, get its columns using PRAGMA table_info
    for (const tableName of tables) {
      const colRes = execQuery(`PRAGMA table_info("${tableName}")`);
      if (colRes && colRes.length > 0) {
        const columns = colRes[0].values.map(row => ({
          cid: row[0] as number,
          name: row[1] as string,
          type: row[2] as string,
          notnull: row[3] as number,
          dflt_value: row[4],
          pk: row[5] as number,
        }));
        newSchema.push({ tableName, columns });
      }
    }

    setSchema(newSchema);
  }, [execQuery, refreshTrigger]);

  if (schema.length === 0) {
    return (
      <div className="p-4 text-center text-[var(--color-text-muted)] border border-dashed border-[var(--color-border)] rounded-md m-4">
        La base de datos está vacía. Crea tablas para ver el esquema.
      </div>
    );
  }

  return (
    <div className="p-4 flex flex-col gap-6 overflow-y-auto">
      <h3 className="text-xl font-bold text-[var(--color-primary)] mb-2">Esquema de la Base de Datos</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {schema.map((table) => (
          <div key={table.tableName} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md shadow-sm overflow-hidden flex flex-col">
            <div className="bg-[var(--color-primary)]/10 px-4 py-2 border-b border-[var(--color-border)] font-bold text-[var(--color-text-main)]">
              {table.tableName}
            </div>
            <div className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="text-[var(--color-text-muted)] text-xs uppercase bg-[var(--color-dark-panel)] border-b border-[var(--color-border)]">
                  <tr>
                    <th className="px-3 py-1.5 font-medium">Columna</th>
                    <th className="px-3 py-1.5 font-medium">Tipo</th>
                    <th className="px-3 py-1.5 font-medium text-center">PK</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {table.columns.map(col => (
                    <tr key={col.cid} className="hover:bg-[var(--color-dark-panel)]/50 transition-colors">
                      <td className="px-3 py-2 font-mono text-[var(--color-text-main)]">{col.name}</td>
                      <td className="px-3 py-2 text-[var(--color-text-muted)]">{col.type}</td>
                      <td className="px-3 py-2 text-center text-xs">
                        {col.pk === 1 ? <span className="text-yellow-500 font-bold bg-yellow-500/10 px-1.5 rounded">PK</span> : ''}
                      </td>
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
