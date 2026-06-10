import { useState, useEffect } from 'react';
import { Database } from 'lucide-react';
import { type QueryResults } from '../types';

interface SchemaViewerProps {
  lastRun: number;
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
}

interface TableInfo {
  name: string;
  columns: { name: string; type: string; pk: boolean }[];
}

export function SchemaViewer({ lastRun, execQuery }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableInfo[]>([]);

  useEffect(() => {
    const fetchSchema = () => {
      const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (!tablesRes.results || tablesRes.results.length === 0 || !tablesRes.results[0].values) {
        setSchema([]);
        return;
      }

      const tables = tablesRes.results[0].values.map(v => v[0] as string);
      const newSchema: TableInfo[] = [];

      for (const table of tables) {
        const infoRes = execQuery(`PRAGMA table_info("${table}");`);
        if (infoRes.results && infoRes.results.length > 0 && infoRes.results[0].values) {
          const columns = infoRes.results[0].values.map(col => ({
            name: col[1] as string,
            type: col[2] as string,
            pk: Boolean(col[5])
          }));
          newSchema.push({ name: table, columns });
        }
      }
      setSchema(newSchema);
    };

    fetchSchema();
  }, [lastRun, execQuery]);

  if (schema.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-muted)] p-4 text-center">
        <Database size={32} className="mb-2 opacity-50" />
        <p className="text-sm">No hay tablas en la base de datos.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4 overflow-y-auto max-h-[300px]">
      <h3 className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase flex items-center gap-2">
        <Database size={16} /> Esquema de la Base de Datos
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {schema.map((table) => (
          <div key={table.name} className="bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)] overflow-hidden shadow-sm">
            <div className="bg-[var(--color-dark-panel)] px-3 py-2 border-b border-[var(--color-border)] font-semibold text-sm flex items-center gap-2">
              <span className="text-[var(--color-primary)]">#</span> {table.name}
            </div>
            <ul className="divide-y divide-[var(--color-border)]">
              {table.columns.map(col => (
                <li key={col.name} className="px-3 py-1.5 text-xs flex justify-between items-center">
                  <span className={col.pk ? "font-bold text-[var(--color-text-main)] flex items-center gap-1" : "text-[var(--color-text-main)]"}>
                    {col.name} {col.pk && <span className="text-[10px] text-[var(--color-primary)] bg-[var(--color-primary)]/10 px-1 rounded">PK</span>}
                  </span>
                  <span className="text-[var(--color-text-muted)] font-mono">{col.type}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
