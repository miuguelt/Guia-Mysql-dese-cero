import { useState, useEffect } from 'react';
import { Database } from 'lucide-react';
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
    // Get all user tables
    const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    if (!res || res.length === 0 || !res[0].values) {
      setSchema([]);
      return;
    }

    const tables: TableSchema[] = [];
    const tableNames = res[0].values.map((row: any) => row[0]);

    // For each table, get its columns
    for (const name of tableNames) {
      const infoRes = execQuery(`PRAGMA table_info("${name}");`);
      if (infoRes && infoRes.length > 0 && infoRes[0].values) {
        const columns = infoRes[0].values.map((row: any) => ({
          name: row[1],
          type: row[2]
        }));
        tables.push({ name, columns });
      }
    }

    setSchema(tables);
  }, [execQuery, lastRun]);

  if (schema.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-muted)] gap-4">
        <Database size={48} className="opacity-50" />
        <p>No hay tablas creadas en la base de datos.</p>
        <p className="text-sm">Ejecuta <code>CREATE TABLE</code> para empezar.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4 overflow-y-auto h-full">
      <h3 className="text-lg font-bold text-[var(--color-primary)] mb-2 flex items-center gap-2">
        <Database size={20} /> Esquema de la Base de Datos
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {schema.map(table => (
          <div key={table.name} className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-md overflow-hidden">
            <div className="bg-[var(--color-dark-bg)] px-3 py-2 font-bold text-sm border-b border-[var(--color-border)]">
              {table.name}
            </div>
            <ul className="divide-y divide-[var(--color-border)]">
              {table.columns.map(col => (
                <li key={col.name} className="px-3 py-2 text-sm flex justify-between">
                  <span className="text-[var(--color-text-main)]">{col.name}</span>
                  <span className="text-[var(--color-text-muted)] text-xs font-mono">{col.type || 'TEXT'}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
