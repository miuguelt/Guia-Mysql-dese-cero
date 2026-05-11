import { useEffect, useState } from 'react';
import { Database, Table } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  useEffect(() => {
    // We only query the tables, then for each table we query PRAGMA table_info
    const getSchemas = () => {
      const res = execQuery(`
        SELECT name
        FROM sqlite_master
        WHERE type = 'table' AND name NOT LIKE 'sqlite_%';
      `);

      if (!res.results || res.results.length === 0) {
        setSchemas([]);
        return;
      }

      const tableNames = res.results[0].values.map(v => v[0] as string);

      const newSchemas: TableSchema[] = [];
      for (const name of tableNames) {
        const infoRes = execQuery(`PRAGMA table_info("${name}");`);
        if (infoRes.results && infoRes.results.length > 0) {
          const columns = infoRes.results[0].values.map(col => ({
            name: col[1] as string,
            type: col[2] as string
          }));
          newSchemas.push({ name, columns });
        }
      }
      setSchemas(newSchemas);
    };

    getSchemas();
  }, [execQuery, lastRun]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 mb-2 text-[var(--color-primary)]">
        <Database size={24} />
        <h3 className="text-xl font-bold">Esquema de Base de Datos</h3>
      </div>

      {schemas.length === 0 ? (
        <div className="text-[var(--color-text-muted)] italic p-4 bg-[var(--color-dark-bg)] rounded-md">
          No hay tablas creadas. Ejecuta sentencias CREATE TABLE para comenzar.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schemas.map(schema => (
            <div key={schema.name} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-panel)] px-4 py-2 border-b border-[var(--color-border)] flex items-center gap-2 font-semibold">
                <Table size={16} className="text-[var(--color-primary)]" />
                {schema.name}
              </div>
              <ul className="p-2">
                {schema.columns.map((col, idx) => (
                  <li key={idx} className="flex justify-between px-2 py-1 text-sm border-b border-[var(--color-border)] last:border-0">
                    <span className="font-mono text-[var(--color-text-main)]">{col.name}</span>
                    <span className="text-[var(--color-text-muted)] text-xs">{col.type}</span>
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
