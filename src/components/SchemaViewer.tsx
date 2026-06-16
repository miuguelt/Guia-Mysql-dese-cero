import { useState, useEffect } from 'react';
import { type QueryResults } from '../types';
import { Database } from 'lucide-react';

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
    const fetchSchema = () => {
      const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (!res.results || res.results.length === 0) {
        setSchemas([]);
        return;
      }

      const tableNames = res.results[0].values.map(v => String(v[0]));
      const newSchemas: TableSchema[] = [];

      for (const name of tableNames) {
        const colRes = execQuery(`PRAGMA table_info("${name}");`);
        if (colRes.results && colRes.results.length > 0) {
          const columns = colRes.results[0].values.map(v => ({
            name: String(v[1]),
            type: String(v[2])
          }));
          newSchemas.push({ name, columns });
        } else {
          newSchemas.push({ name, columns: [] });
        }
      }

      setSchemas(newSchemas);
    };

    fetchSchema();
  }, [execQuery, lastRun]);

  if (schemas.length === 0) return null;

  return (
    <div className="bg-[var(--color-dark-panel)] p-4 rounded-lg border border-[var(--color-border)] shadow-md mt-6 mb-2">
      <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-4 flex items-center gap-2">
        <Database size={16} />
        Esquema de la Base de Datos
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {schemas.map((table) => (
          <div key={table.name} className="bg-[var(--color-dark-bg)] rounded-md overflow-hidden border border-[var(--color-border)]">
            <div className="bg-[var(--color-primary)]/10 px-3 py-2 border-b border-[var(--color-border)]">
              <h4 className="font-semibold text-sm text-[var(--color-primary)]">{table.name}</h4>
            </div>
            <div className="p-2 flex flex-col gap-1">
              {table.columns.map(col => (
                <div key={col.name} className="flex justify-between text-xs px-2 py-1 hover:bg-[var(--color-dark-panel)] rounded">
                  <span className="font-medium text-[var(--color-text-main)]">{col.name}</span>
                  <span className="text-[var(--color-text-muted)] opacity-70">{col.type}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
