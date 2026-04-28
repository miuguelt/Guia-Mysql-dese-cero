import { useState, useEffect } from 'react';
import { Database } from 'lucide-react';
import { type QueryResults } from '../types';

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
    const { results, error } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    if (error || !results || results.length === 0) {
      setSchemas([]);
      return;
    }

    const tables = results[0].values.map((v) => String(v[0]));
    const newSchemas: TableSchema[] = [];

    for (const table of tables) {
      const { results: tableInfo, error: infoError } = execQuery(`PRAGMA table_info("${table}");`);
      if (!infoError && tableInfo && tableInfo.length > 0) {
        // PRAGMA table_info returns: cid, name, type, notnull, dflt_value, pk
        const columns = tableInfo[0].values.map((v) => ({
          name: String(v[1]),
          type: String(v[2])
        }));
        newSchemas.push({ name: table, columns });
      } else {
        newSchemas.push({ name: table, columns: [] });
      }
    }

    setSchemas(newSchemas);
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg overflow-hidden flex flex-col h-full">
      <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)] flex items-center gap-2">
        <Database size={16} className="text-[var(--color-text-muted)]" />
        <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">Esquema de Base de Datos</span>
      </div>
      <div className="flex-1 overflow-auto p-4 flex flex-col gap-4">
        {schemas.length === 0 ? (
          <div className="text-center text-[var(--color-text-muted)] text-sm italic mt-4">
            No hay tablas en la base de datos.
          </div>
        ) : (
          schemas.map((schema) => (
            <div key={schema.name} className="border border-[var(--color-border)] rounded-md bg-[var(--color-dark-bg)] overflow-hidden">
              <div className="px-3 py-2 bg-[var(--color-dark-panel)] border-b border-[var(--color-border)] font-semibold text-sm text-[var(--color-primary)]">
                {schema.name}
              </div>
              <div className="p-2 flex flex-col gap-1">
                {schema.columns.map((col) => (
                  <div key={col.name} className="flex justify-between text-xs px-2 py-1 hover:bg-[var(--color-dark-panel)] rounded transition-colors">
                    <span className="text-[var(--color-text-main)]">{col.name}</span>
                    <span className="text-[var(--color-text-muted)]">{col.type}</span>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
