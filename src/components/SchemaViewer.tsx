import { useState, useEffect } from 'react';
import { Database, Table } from 'lucide-react';
import { type QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null, error: string | null };
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    let active = true;
    setTimeout(() => {
      if (!active) return;
      // Read sqlite_master to find all tables
      const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");

      if (res.results && res.results.length > 0) {
        const tables = res.results[0].values.map(row => row[0] as string);

        const newSchema: TableSchema[] = [];
        for (const tableName of tables) {
          // Safe PRAGMA table_info to get columns for each table
          const colsRes = execQuery(`PRAGMA table_info("${tableName}")`);
          if (colsRes.results && colsRes.results.length > 0) {
            const columns = colsRes.results[0].values.map(row => ({
              name: row[1] as string,
              type: row[2] as string
            }));
            newSchema.push({ name: tableName, columns });
          } else {
            newSchema.push({ name: tableName, columns: [] });
          }
        }
        if (active) setSchema(newSchema);
      } else {
        if (active) setSchema([]);
      }
    }, 0);
    return () => {
      active = false;
    };
  }, [execQuery, lastRun]);

  if (schema.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-muted)] p-6 text-center">
        <Database size={48} className="mb-4 opacity-20" />
        <p>No hay tablas en la base de datos.</p>
        <p className="text-sm mt-2 opacity-70">Usa CREATE TABLE para empezar.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-lg font-semibold flex items-center gap-2 text-[var(--color-primary)]">
        <Database size={20} />
        Esquema de la Base de Datos
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {schema.map(table => (
          <div key={table.name} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md overflow-hidden">
            <div className="px-3 py-2 bg-[var(--color-border)]/30 font-semibold flex items-center gap-2">
              <Table size={16} className="text-[var(--color-text-muted)]" />
              {table.name}
            </div>
            <div className="p-3 flex flex-col gap-1">
              {table.columns.map(col => (
                <div key={col.name} className="flex justify-between text-sm">
                  <span className="text-[var(--color-text-main)] font-mono">{col.name}</span>
                  <span className="text-[var(--color-text-muted)] text-xs uppercase">{col.type}</span>
                </div>
              ))}
              {table.columns.length === 0 && (
                <span className="text-[var(--color-text-muted)] text-sm italic">Sin columnas definidas</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
