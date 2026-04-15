import { useState, useEffect } from 'react';
import { Database, Table } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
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

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    try {
      // Find all user tables
      const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (!tablesRes || tablesRes.length === 0) {
        setSchema([]);
        return;
      }

      const tableNames = tablesRes[0].values.map(row => row[0] as string);

      const newSchema: TableSchema[] = tableNames.map(tableName => {
        // Find columns for each table
        const colsRes = execQuery(`PRAGMA table_info("${tableName}");`);

        let columns: ColumnInfo[] = [];
        if (colsRes && colsRes.length > 0) {
          columns = colsRes[0].values.map(row => ({
            cid: row[0] as number,
            name: row[1] as string,
            type: row[2] as string,
            notnull: row[3] as number,
            dflt_value: row[4],
            pk: row[5] as number
          }));
        }

        return { name: tableName, columns };
      });

      setSchema(newSchema);
    } catch (e) {
      console.error("Error loading schema", e);
    }
  }, [execQuery, lastRun]);

  if (schema.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-[var(--color-text-muted)] p-6 bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)]">
        <Database size={32} className="mb-3 opacity-50" />
        <p className="text-sm text-center">La base de datos está vacía. Ejecuta CREATE TABLE para crear tablas.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Esquema Actual</h3>
      <div className="flex flex-col gap-3">
        {schema.map(table => (
          <div key={table.name} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md overflow-hidden">
            <div className="px-3 py-2 bg-[var(--color-dark-panel)] border-b border-[var(--color-border)] flex items-center gap-2">
              <Table size={16} className="text-[var(--color-primary)]" />
              <span className="font-mono text-sm font-semibold">{table.name}</span>
            </div>
            <div className="p-2">
              <table className="w-full text-left text-xs font-mono">
                <tbody>
                  {table.columns.map(col => (
                    <tr key={col.name} className="border-b border-[var(--color-border)]/50 last:border-0">
                      <td className="py-1 px-2 text-[var(--color-text-main)]">
                        {col.name}
                        {col.pk === 1 && <span className="ml-1 text-[var(--color-success)]" title="Primary Key">🔑</span>}
                      </td>
                      <td className="py-1 px-2 text-[var(--color-text-muted)] text-right">{col.type}</td>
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
