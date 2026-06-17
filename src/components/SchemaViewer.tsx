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
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  useEffect(() => {
    let active = true;

    setTimeout(() => {
      if (!active) return;
      // Read tables
      const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (res.results && res.results.length > 0) {
        const tables = res.results[0].values.map(v => v[0] as string);

        const newSchemas: TableSchema[] = [];
        for (const tableName of tables) {
          const infoRes = execQuery(`PRAGMA table_info("${tableName}");`);
          if (infoRes.results && infoRes.results.length > 0) {
            const columns = infoRes.results[0].values.map(row => ({
              name: row[1] as string,
              type: row[2] as string
            }));
            newSchemas.push({ name: tableName, columns });
          } else {
            newSchemas.push({ name: tableName, columns: [] });
          }
        }
        setSchemas(newSchemas);
      } else {
        setSchemas([]);
      }
    }, 0);

    return () => {
      active = false;
    };
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg mt-6">
      <h3 className="text-xl font-bold mb-4 text-[var(--color-primary)] flex items-center gap-2">
        <Database className="w-5 h-5" />
        Esquema de la Base de Datos
      </h3>
      {schemas.length === 0 ? (
        <p className="text-[var(--color-text-muted)] text-sm italic">
          No hay tablas creadas. Usa CREATE TABLE para empezar.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {schemas.map((table) => (
            <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-bg)] px-3 py-2 border-b border-[var(--color-border)] flex items-center gap-2">
                <Table className="w-4 h-4 text-[var(--color-primary)]" />
                <span className="font-semibold text-sm">{table.name}</span>
              </div>
              <ul className="divide-y divide-[var(--color-border)]">
                {table.columns.map((col, idx) => (
                  <li key={idx} className="px-3 py-1.5 text-xs flex justify-between">
                    <span className="text-[var(--color-text-main)] font-medium">{col.name}</span>
                    <span className="text-[var(--color-text-muted)] font-mono">{col.type}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
