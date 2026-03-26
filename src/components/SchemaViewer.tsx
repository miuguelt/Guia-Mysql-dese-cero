import { useState, useEffect } from 'react';
import { useDatabase } from '../hooks/useDatabase';
import { Database, Table } from 'lucide-react';

interface SchemaViewerProps {
  lastRun: number;
}

interface ColumnInfo {
  cid: number;
  name: string;
  type: string;
  notnull: number;
  dflt_value: any;
  pk: number;
}

interface TableSchema {
  name: string;
  columns: ColumnInfo[];
}

export function SchemaViewer({ lastRun }: SchemaViewerProps) {
  const { isReady, execQuery } = useDatabase();
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    if (!isReady) return;

    // Fetch tables
    try {
      const tableRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (!tableRes || tableRes.length === 0) {
        setSchema([]);
        return;
      }

      const tables = tableRes[0].values.map((row: any) => row[0] as string);
      const newSchema: TableSchema[] = [];

      for (const tableName of tables) {
        const colRes = execQuery(`PRAGMA table_info("${tableName}");`);
        if (colRes && colRes.length > 0) {
          const columns = colRes[0].values.map((row: any) => ({
            cid: row[0],
            name: row[1],
            type: row[2],
            notnull: row[3],
            dflt_value: row[4],
            pk: row[5],
          }));
          newSchema.push({ name: tableName, columns });
        } else {
          newSchema.push({ name: tableName, columns: [] });
        }
      }

      setSchema(newSchema);
    } catch (e) {
      console.error("Error fetching schema", e);
    }
  }, [isReady, execQuery, lastRun]);

  if (!isReady || schema.length === 0) {
    return (
      <div className="p-4 text-center text-[var(--color-text-muted)] text-sm italic">
        No hay tablas en la base de datos actual.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4 overflow-y-auto max-h-[400px]">
      <div className="flex items-center gap-2 mb-2 text-[var(--color-primary)]">
        <Database size={18} />
        <h3 className="font-semibold text-sm uppercase tracking-wider">Esquema de la Base de Datos</h3>
      </div>

      {schema.map((table) => (
        <div key={table.name} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md overflow-hidden shadow-sm">
          <div className="flex items-center gap-2 px-3 py-2 bg-[var(--color-dark-panel)] border-b border-[var(--color-border)]">
            <Table size={16} className="text-[var(--color-text-muted)]" />
            <span className="font-bold text-sm">{table.name}</span>
          </div>
          <div className="p-0">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--color-dark-bg)] text-[var(--color-text-muted)] text-xs border-b border-[var(--color-border)]">
                  <th className="px-3 py-1.5 font-medium">Columna</th>
                  <th className="px-3 py-1.5 font-medium">Tipo</th>
                  <th className="px-3 py-1.5 font-medium text-center">PK</th>
                </tr>
              </thead>
              <tbody>
                {table.columns.map((col) => (
                  <tr key={col.name} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-dark-panel)]/50 transition-colors">
                    <td className="px-3 py-1.5 text-xs font-mono">{col.name}</td>
                    <td className="px-3 py-1.5 text-xs text-[var(--color-primary)]/80">{col.type}</td>
                    <td className="px-3 py-1.5 text-xs text-center">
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
