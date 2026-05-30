import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';
import { Database } from 'lucide-react';

interface SchemaViewerProps {
  lastRun: number;
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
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

export function SchemaViewer({ lastRun, execQuery }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    let active = true;

    setTimeout(() => {
      if (!active) return;

      // 1. Get all tables
      const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (!res.results || res.results.length === 0) {
        setSchema([]);
        return;
      }

      const tableNames = res.results[0].values.map(row => row[0] as string);
      const newSchema: TableSchema[] = [];

      // 2. Get info for each table
      for (const tableName of tableNames) {
        const infoRes = execQuery(`PRAGMA table_info("${tableName}");`);
        if (infoRes.results && infoRes.results.length > 0) {
          const columns = infoRes.results[0].values.map(row => ({
            cid: row[0] as number,
            name: row[1] as string,
            type: row[2] as string,
            notnull: row[3] as number,
            dflt_value: row[4],
            pk: row[5] as number
          }));
          newSchema.push({ name: tableName, columns });
        } else {
          newSchema.push({ name: tableName, columns: [] });
        }
      }

      setSchema(newSchema);
    }, 0);

    return () => {
      active = false;
    };
  }, [lastRun, execQuery]);

  if (schema.length === 0) {
    return (
      <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg p-4">
        <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2 flex items-center gap-2">
          <Database size={16} /> Esquema de la Base de Datos
        </h3>
        <p className="text-sm text-[var(--color-text-muted)] italic">
          La base de datos está vacía. Crea una tabla para verla aquí.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg p-4 flex flex-col gap-4">
      <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider flex items-center gap-2">
        <Database size={16} /> Esquema de la Base de Datos
      </h3>
      <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto">
        {schema.map((table) => (
          <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
            <div className="bg-[var(--color-dark-bg)] px-3 py-2 font-mono text-sm font-semibold border-b border-[var(--color-border)] flex justify-between items-center text-[var(--color-primary)]">
              <span>{table.name}</span>
            </div>
            <div className="p-2 bg-[var(--color-dark-panel)]">
              {table.columns.length === 0 ? (
                <span className="text-xs text-[var(--color-text-muted)] italic px-2">Sin columnas</span>
              ) : (
                <ul className="text-xs font-mono space-y-1">
                  {table.columns.map((col) => (
                    <li key={col.name} className="flex items-center justify-between px-2 py-1 rounded hover:bg-[var(--color-dark-bg)] group">
                      <span className="flex items-center gap-2">
                        <span className={col.pk ? "text-[var(--color-warning)] font-bold" : "text-[var(--color-text-main)]"}>
                          {col.name}
                        </span>
                      </span>
                      <span className="text-[var(--color-text-muted)] text-[10px] uppercase">
                        {col.type} {col.pk ? "PK" : ""} {col.notnull ? "NOT NULL" : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
