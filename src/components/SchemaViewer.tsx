import { useState, useEffect } from 'react';
import { Database } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { cid: number; name: string; type: string; notnull: number; dflt_value: any; pk: number }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    // Fetch tables
    const tableRes = execQuery(`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'`);

    if (tableRes.results && tableRes.results.length > 0) {
      const tables = tableRes.results[0].values.map(row => row[0] as string);

      const fullSchema = tables.map(tableName => {
        const colRes = execQuery(`PRAGMA table_info("${tableName}")`);
        let columns: TableSchema['columns'] = [];

        if (colRes.results && colRes.results.length > 0) {
          const cols = colRes.results[0];
          columns = cols.values.map(valRow => {
            return {
              cid: valRow[0] as number,
              name: valRow[1] as string,
              type: valRow[2] as string,
              notnull: valRow[3] as number,
              dflt_value: valRow[4],
              pk: valRow[5] as number
            };
          });
        }

        return { name: tableName, columns };
      });

      setSchema(fullSchema);
    } else {
      setSchema([]);
    }
  }, [execQuery, lastRun]);

  if (schema.length === 0) {
    return (
      <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg p-4 mb-6">
        <h3 className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase mb-3 flex items-center gap-2">
          <Database size={16} /> Base de Datos (Esquema)
        </h3>
        <p className="text-sm text-[var(--color-text-muted)]">No hay tablas en la base de datos.</p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg p-4 mb-6">
      <h3 className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase mb-3 flex items-center gap-2">
        <Database size={16} /> Base de Datos (Esquema)
      </h3>
      <div className="flex flex-col gap-4">
        {schema.map(table => (
          <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
            <div className="bg-[var(--color-dark-bg)] px-3 py-2 font-mono text-sm font-semibold border-b border-[var(--color-border)]">
              {table.name}
            </div>
            <div className="p-3 bg-[var(--color-dark-panel)]">
              {table.columns.length > 0 ? (
                <ul className="text-sm space-y-1">
                  {table.columns.map(col => (
                    <li key={col.name} className="flex items-center justify-between font-mono">
                      <span className="text-[var(--color-primary)]">{col.name}</span>
                      <span className="text-[var(--color-text-muted)] text-xs flex gap-2">
                        {col.type}
                        {col.pk === 1 && <span className="text-yellow-500 font-bold ml-1" title="Primary Key">PK</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[var(--color-text-muted)] italic">Sin columnas</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
