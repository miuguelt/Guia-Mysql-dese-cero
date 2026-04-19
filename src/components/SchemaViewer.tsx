import { useState, useEffect } from 'react';
import { Database, TableProperties } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: Array<{ name: string; type: string; isPrimaryKey: boolean }>;
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  useEffect(() => {
    // 1. Get all user tables
    const { results } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    if (!results || results.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSchemas([]);
      return;
    }

    const tableNames = results[0].values.map(v => v[0] as string);
    const newSchemas: TableSchema[] = [];

    // 2. For each table, get its info
    for (const tableName of tableNames) {
      const { results: infoResults } = execQuery(`PRAGMA table_info("${tableName}");`);
      if (infoResults && infoResults.length > 0) {
        const columns = infoResults[0].values.map(col => {
          // PRAGMA table_info returns: cid, name, type, notnull, dflt_value, pk
          return {
            name: col[1] as string,
            type: col[2] as string,
            isPrimaryKey: Boolean(col[5])
          };
        });
        newSchemas.push({ name: tableName, columns });
      }
    }

    setSchemas(newSchemas);
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-4 rounded-lg border border-[var(--color-border)] shadow-md text-[var(--color-text-main)] overflow-y-auto max-h-[300px]">
      <div className="flex items-center gap-2 mb-4 text-[var(--color-primary)]">
        <Database size={20} />
        <h3 className="font-bold text-lg">Esquema de Base de Datos</h3>
      </div>

      {schemas.length === 0 ? (
        <p className="text-sm text-[var(--color-text-muted)] italic">No hay tablas creadas.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {schemas.map(schema => (
            <div key={schema.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-bg)] px-3 py-2 border-b border-[var(--color-border)] flex items-center gap-2">
                <TableProperties size={16} className="text-[var(--color-primary)]" />
                <span className="font-semibold text-sm">{schema.name}</span>
              </div>
              <ul className="divide-y divide-[var(--color-border)] bg-[var(--color-dark-panel)] text-sm">
                {schema.columns.map(col => (
                  <li key={col.name} className="px-3 py-1.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-gray-300">{col.name}</span>
                      {col.isPrimaryKey && (
                        <span className="text-[10px] bg-yellow-600/20 text-yellow-500 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">PK</span>
                      )}
                    </div>
                    <span className="text-[var(--color-text-muted)] text-xs uppercase">{col.type}</span>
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
