import { useState, useEffect } from 'react';
import { Database } from 'lucide-react';
import type { QueryResults, SqlValue } from '../types';

interface SchemaViewerProps {
  lastRun: number;
  execQuery: (query: string) => { results: QueryResults[] | null, error: string | null };
}

interface TableSchema {
  name: string;
  columns: {
    cid: SqlValue;
    name: SqlValue;
    type: SqlValue;
    notnull: SqlValue;
    dflt_value: SqlValue;
    pk: SqlValue;
  }[];
}

export function SchemaViewer({ lastRun, execQuery }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      // Get all tables
      const { results: tablesRes, error: tablesErr } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (tablesErr) {
        setError(tablesErr);
        return;
      }

      if (!tablesRes || tablesRes.length === 0 || tablesRes[0].values.length === 0) {
        setSchema([]);
        return;
      }

      const tables: TableSchema[] = [];

      for (const row of tablesRes[0].values) {
        const tableName = row[0] as string;

        // Get columns for each table
        const { results: colsRes, error: colsErr } = execQuery(`PRAGMA table_info("${tableName}");`);

        if (colsErr) {
          setError(colsErr);
          continue;
        }

        if (colsRes && colsRes.length > 0) {
          const columns = colsRes[0].values.map(colRow => ({
            cid: colRow[0],
            name: colRow[1],
            type: colRow[2],
            notnull: colRow[3],
            dflt_value: colRow[4],
            pk: colRow[5]
          }));

          tables.push({
            name: tableName,
            columns
          });
        }
      }

      setSchema(tables);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [execQuery, lastRun]);

  if (error) {
    return (
      <div className="p-4 bg-[var(--color-error)]/10 text-[var(--color-error)] rounded-md text-sm">
        Error loading schema: {error}
      </div>
    );
  }

  if (schema.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-[var(--color-text-muted)] text-center bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)]">
        <Database size={48} className="mb-4 opacity-50" />
        <p>No hay tablas en la base de datos.</p>
        <p className="text-sm mt-2">Ejecuta una consulta CREATE TABLE para empezar.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-lg font-semibold text-[var(--color-primary)] flex items-center gap-2">
        <Database size={20} />
        Esquema de la Base de Datos
      </h3>
      <div className="grid grid-cols-1 gap-4">
        {schema.map((table) => (
          <div key={table.name} className="bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)] overflow-hidden">
            <div className="bg-[var(--color-dark-panel)] px-4 py-2 border-b border-[var(--color-border)] font-mono font-bold text-sm text-[var(--color-text-main)]">
              {table.name}
            </div>
            <div className="p-0">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[var(--color-dark-bg)] text-[var(--color-text-muted)] border-b border-[var(--color-border)]">
                  <tr>
                    <th className="px-4 py-2 font-medium">Columna</th>
                    <th className="px-4 py-2 font-medium">Tipo</th>
                    <th className="px-4 py-2 font-medium">PK</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {table.columns.map((col, idx) => (
                    <tr key={idx} className="hover:bg-[var(--color-dark-panel)]/50">
                      <td className="px-4 py-1.5 text-[var(--color-text-main)]">{String(col.name)}</td>
                      <td className="px-4 py-1.5 text-[var(--color-text-muted)]">{String(col.type)}</td>
                      <td className="px-4 py-1.5 text-[var(--color-primary)]">
                        {col.pk ? '🔑' : ''}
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
