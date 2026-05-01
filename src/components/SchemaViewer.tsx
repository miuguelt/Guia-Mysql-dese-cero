import { useEffect, useState } from 'react';
import type { QueryResults } from '../types';
import { Database } from 'lucide-react';

interface SchemaViewerProps {
  lastRun: number;
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ lastRun, execQuery }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    // Solo actualiza si hay una instancia de base de datos lista
    const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    if (!res.results || res.results.length === 0) {
      setSchema([]);
      return;
    }

    const tables: TableSchema[] = [];
    const tableNames = res.results[0].values.map((row) => row[0] as string);

    for (const tableName of tableNames) {
      const colRes = execQuery(`PRAGMA table_info("${tableName}");`);
      if (colRes.results && colRes.results.length > 0) {
        const columns = colRes.results[0].values.map((row) => ({
          name: row[1] as string,
          type: row[2] as string,
        }));
        tables.push({ name: tableName, columns });
      }
    }

    setSchema(tables);
  }, [lastRun, execQuery]);

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md p-4 shadow-lg h-full overflow-y-auto">
      <div className="flex items-center gap-2 mb-4 border-b border-[var(--color-border)] pb-2">
        <Database size={20} className="text-[var(--color-primary)]" />
        <h3 className="font-semibold text-[var(--color-text-main)]">Esquema de Base de Datos</h3>
      </div>

      {schema.length === 0 ? (
        <p className="text-sm text-[var(--color-text-muted)] italic">No hay tablas creadas aún. ¡Crea una!</p>
      ) : (
        <div className="flex flex-col gap-4">
          {schema.map((table) => (
            <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-bg)] px-3 py-1.5 font-mono text-sm font-bold text-[var(--color-primary)] border-b border-[var(--color-border)]">
                {table.name}
              </div>
              <div className="p-2">
                {table.columns.map((col) => (
                  <div key={col.name} className="flex justify-between text-xs py-1 px-1 hover:bg-[var(--color-dark-bg)] rounded">
                    <span className="font-mono text-[var(--color-text-main)]">{col.name}</span>
                    <span className="font-mono text-[var(--color-text-muted)]">{col.type}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
