import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';
import { Database, Table } from 'lucide-react';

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
    // 1. Get all user tables
    const { results: tablesRes } = execQuery(
      `SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';`
    );

    if (!tablesRes || tablesRes.length === 0 || !tablesRes[0].values) {
      setSchema([]);
      return;
    }

    const tables = tablesRes[0].values.map(row => String(row[0]));
    const newSchema: TableSchema[] = [];

    // 2. Get columns for each table
    for (const tableName of tables) {
      const { results: columnsRes } = execQuery(`PRAGMA table_info("${tableName}");`);

      const columns = columnsRes?.[0]?.values?.map(row => ({
        name: String(row[1]), // cid, name, type, notnull, dflt_value, pk
        type: String(row[2])
      })) || [];

      newSchema.push({
        name: tableName,
        columns
      });
    }

    setSchema(newSchema);
  }, [execQuery, lastRun]);

  if (schema.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-muted)] p-6 text-center">
        <Database size={48} className="mb-4 opacity-50" />
        <p>La base de datos está vacía.</p>
        <p className="text-sm mt-2">Crea tablas usando comandos SQL (CREATE TABLE).</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {schema.map((table) => (
        <div key={table.name} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md overflow-hidden">
          <div className="bg-[var(--color-dark-panel)] px-4 py-2 border-b border-[var(--color-border)] flex items-center gap-2">
            <Table size={16} className="text-[var(--color-primary)]" />
            <span className="font-semibold">{table.name}</span>
          </div>
          <div className="p-0">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-[var(--color-text-muted)] border-b border-[var(--color-border)]">
                <tr>
                  <th className="px-4 py-1.5 font-medium">Columna</th>
                  <th className="px-4 py-1.5 font-medium">Tipo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {table.columns.map((col, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-1.5">{col.name}</td>
                    <td className="px-4 py-1.5 text-[var(--color-text-muted)] font-mono text-xs">{col.type}</td>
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
