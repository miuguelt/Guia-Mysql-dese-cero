import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    // Intentar obtener las tablas del usuario
    const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    if (!res || res.length === 0 || !res[0].values) {
      setSchema([]);
      return;
    }

    const tables = res[0].values.map(row => String(row[0]));
    const newSchema: TableSchema[] = [];

    for (const table of tables) {
      const infoRes = execQuery(`PRAGMA table_info("${table}");`);
      if (infoRes && infoRes.length > 0 && infoRes[0].values) {
        const columns = infoRes[0].values.map(row => ({
          name: String(row[1]),
          type: String(row[2])
        }));
        newSchema.push({ name: table, columns });
      } else {
        newSchema.push({ name: table, columns: [] });
      }
    }

    setSchema(newSchema);
  }, [execQuery, lastRun]);

  if (schema.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-[var(--color-text-muted)] text-sm p-4">
        No hay tablas en la base de datos.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4 overflow-y-auto h-full">
      {schema.map((table) => (
        <div key={table.name} className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-sm">
          <div className="px-4 py-2 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)]">
            <span className="font-bold text-[var(--color-primary)]">{table.name}</span>
          </div>
          <div className="p-2">
            <table className="w-full text-sm text-left">
              <tbody>
                {table.columns.map((col, idx) => (
                  <tr key={idx} className="border-b border-[var(--color-border)] last:border-0">
                    <td className="py-1 px-2 text-[var(--color-text-main)]">{col.name}</td>
                    <td className="py-1 px-2 text-[var(--color-text-muted)] text-xs uppercase">{col.type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
