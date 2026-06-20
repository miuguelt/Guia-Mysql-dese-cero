import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null, error: string | null };
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string, type: string }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  useEffect(() => {
    // We only care about tables/views created by user, ignore sqlite internal tables
    const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%';");

    if (tablesRes.results && tablesRes.results.length > 0 && tablesRes.results[0].values.length > 0) {
      const tableNames = tablesRes.results[0].values.map(row => row[0] as string);

      const newSchemas: TableSchema[] = tableNames.map(tableName => {
        // Query PRAGMA table_info to get columns for the table
        const colsRes = execQuery(`PRAGMA table_info("${tableName}");`);
        let columns: {name: string, type: string}[] = [];

        if (colsRes.results && colsRes.results.length > 0) {
           columns = colsRes.results[0].values.map(row => ({
             name: row[1] as string, // column name
             type: row[2] as string  // column type
           }));
        }
        return { name: tableName, columns };
      });

      setSchemas(newSchemas);
    } else {
      setSchemas([]);
    }
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg overflow-y-auto">
      <h3 className="text-xl font-bold mb-4 text-[var(--color-primary)]">Esquema de la Base de Datos</h3>
      {schemas.length === 0 ? (
        <p className="text-[var(--color-text-muted)] italic">No hay tablas creadas actualmente. Usa el editor para crear tablas.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {schemas.map(schema => (
            <div key={schema.name} className="border border-[var(--color-border)] rounded-md overflow-hidden shadow-sm">
              <div className="bg-[var(--color-dark-bg)] px-4 py-2 border-b border-[var(--color-border)] font-semibold text-lg flex items-center gap-2">
                <span>{schema.name}</span>
              </div>
              <ul className="divide-y divide-[var(--color-border)] bg-[var(--color-dark-panel)]">
                {schema.columns.map(col => (
                  <li key={col.name} className="px-4 py-2 flex justify-between items-center text-sm">
                    <span className="font-mono text-[var(--color-text-main)]">{col.name}</span>
                    <span className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider">{col.type}</span>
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
