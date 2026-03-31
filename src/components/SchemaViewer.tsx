import { useEffect, useState } from 'react';
import { useDatabase } from '../hooks/useDatabase';
import { Database, Table } from 'lucide-react';

interface SchemaViewerProps {
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: {
    cid: number;
    name: string;
    type: string;
    notnull: number;
    dflt_value: any;
    pk: number;
  }[];
}

export function SchemaViewer({ lastRun }: SchemaViewerProps) {
  const { execQuery, isReady } = useDatabase();
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    if (!isReady) return;

    try {
      const { results: tablesRes } = execQuery(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
      );

      if (tablesRes && tablesRes.length > 0 && tablesRes[0].values) {
        const tableNames = tablesRes[0].values.map(row => row[0] as string);
        const newSchema: TableSchema[] = [];

        for (const tableName of tableNames) {
          const { results: infoRes } = execQuery(`PRAGMA table_info("${tableName}")`);
          if (infoRes && infoRes.length > 0 && infoRes[0].values) {
            const columns = infoRes[0].values.map(row => ({
              cid: Number(row[0]),
              name: String(row[1]),
              type: String(row[2]),
              notnull: Number(row[3]),
              dflt_value: row[4],
              pk: Number(row[5])
            }));
            newSchema.push({ name: tableName, columns });
          }
        }
        setSchema(newSchema);
      } else {
        setSchema([]);
      }
    } catch (e) {
      console.error("Error reading schema:", e);
    }
  }, [isReady, execQuery, lastRun]);

  if (!isReady || schema.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-muted)] text-sm p-4 text-center">
        <Database size={32} className="mb-2 opacity-50" />
        <p>No hay tablas en la base de datos.</p>
        <p className="text-xs opacity-70 mt-1">Crea una tabla para ver su estructura aquí.</p>
      </div>
    );
  }

  return (
    <div className="p-4 flex flex-col gap-4 overflow-y-auto h-full">
      {schema.map((table) => (
        <div key={table.name} className="bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)] overflow-hidden shadow-sm">
          <div className="bg-[var(--color-dark-panel)] px-3 py-2 border-b border-[var(--color-border)] flex items-center gap-2">
            <Table size={16} className="text-[var(--color-primary)]" />
            <span className="font-semibold text-sm">{table.name}</span>
          </div>
          <div className="p-0">
            <table className="w-full text-left text-xs">
              <thead className="text-[var(--color-text-muted)] bg-[var(--color-dark-bg)] border-b border-[var(--color-border)]">
                <tr>
                  <th className="px-3 py-1.5 font-medium">Columna</th>
                  <th className="px-3 py-1.5 font-medium">Tipo</th>
                  <th className="px-3 py-1.5 font-medium text-center">PK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]/50">
                {table.columns.map((col) => (
                  <tr key={col.name} className="hover:bg-[var(--color-dark-panel)] transition-colors">
                    <td className="px-3 py-1.5 font-mono text-[var(--color-text-main)]">{col.name}</td>
                    <td className="px-3 py-1.5 text-[var(--color-primary)]/80">{col.type}</td>
                    <td className="px-3 py-1.5 text-center">
                      {col.pk === 1 && <span className="text-yellow-500 font-bold" title="Primary Key">🔑</span>}
                    </td>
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
