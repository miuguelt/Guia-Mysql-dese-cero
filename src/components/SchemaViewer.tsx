import { useEffect, useState } from 'react';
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

    try {
      const { results: tablesRes } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (!tablesRes || tablesRes.length === 0) {
        setSchema([]);
        return;
      }

      const tables = tablesRes[0].values.map(row => row[0] as string);
      const fullSchema: TableSchema[] = [];

      for (const tableName of tables) {
        const { results: columnsRes } = execQuery(`PRAGMA table_info("${tableName}");`);
        if (columnsRes && columnsRes.length > 0) {
          const columns = columnsRes[0].values.map(row => ({
            cid: row[0] as number,
            name: row[1] as string,
            type: row[2] as string,
            notnull: row[3] as number,
            dflt_value: row[4],
            pk: row[5] as number,
          }));
          fullSchema.push({ name: tableName, columns });
        }
      }
      setSchema(fullSchema);
    } catch (err) {
      console.error("Error reading schema:", err);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReady, lastRun]);

  if (!schema || schema.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-muted)] p-6 text-center border-2 border-dashed border-[var(--color-border)] rounded-lg">
        <Database size={32} className="mb-2 opacity-50" />
        <p className="text-sm">La base de datos está vacía.</p>
        <p className="text-xs opacity-75 mt-1">Crea tablas para verlas aquí.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 overflow-y-auto max-h-full pr-2">
      {schema.map((table) => (
        <div key={table.name} className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md overflow-hidden shadow-sm">
          <div className="bg-[var(--color-dark-bg)] px-3 py-2 flex items-center gap-2 border-b border-[var(--color-border)]">
            <Table size={16} className="text-[var(--color-primary)]" />
            <h4 className="font-mono text-sm font-semibold text-[var(--color-text-main)]">{table.name}</h4>
          </div>
          <div className="px-3 py-2">
            <table className="w-full text-left text-xs font-mono">
              <tbody className="divide-y divide-[var(--color-border)]/50">
                {table.columns.map((col) => (
                  <tr key={col.name}>
                    <td className="py-1.5 pr-4">
                      <span className="text-[var(--color-text-main)]">{col.name}</span>
                      {col.pk === 1 && <span className="ml-2 text-amber-500 text-[10px]" title="Primary Key">PK</span>}
                    </td>
                    <td className="py-1.5 text-[var(--color-text-muted)]">{col.type}</td>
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
