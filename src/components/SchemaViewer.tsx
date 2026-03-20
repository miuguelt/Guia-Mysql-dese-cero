import { useState, useEffect } from 'react';
import { Database, Table } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => import('../types').QueryResults[] | null;
}

export function SchemaViewer({ execQuery }: SchemaViewerProps) {
  const [schema, setSchema] = useState<{ table: string; columns: { name: string, type: string }[] }[]>([]);

  useEffect(() => {
    const fetchSchema = () => {
      const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (!res || res.length === 0 || !res[0].values) {
        setSchema([]);
        return;
      }

      const tables = res[0].values.map(row => row[0] as string);
      const newSchema = tables.map(table => {
        const columnsRes = execQuery(`PRAGMA table_info("${table}");`);
        const columns = columnsRes && columnsRes.length > 0
          ? columnsRes[0].values.map(col => ({
              name: String(col[1]),
              type: String(col[2])
            }))
          : [];
        return { table, columns };
      });
      setSchema(newSchema);
    };

    fetchSchema();
    // We would ideally want to re-run this whenever the database changes,
    // but without an event system, we run it once when mounted or triggered.
    const interval = setInterval(fetchSchema, 2000);
    return () => clearInterval(interval);
  }, [execQuery]);

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg overflow-hidden flex flex-col h-full">
      <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)] flex items-center gap-2">
        <Database size={18} className="text-[var(--color-primary)]" />
        <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">Esquema de Base de Datos</span>
      </div>
      <div className="flex-1 overflow-auto p-4 bg-[var(--color-dark-bg)]">
        {schema.length === 0 ? (
          <div className="text-[var(--color-text-muted)] text-sm italic">
            No hay tablas en la base de datos.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {schema.map(({ table, columns }) => (
              <div key={table} className="border border-[var(--color-border)] rounded-md p-3 bg-[var(--color-dark-panel)]">
                <div className="flex items-center gap-2 mb-2">
                  <Table size={16} className="text-[var(--color-success)]" />
                  <span className="font-bold text-[var(--color-text-main)]">{table}</span>
                </div>
                <div className="pl-6 flex flex-col gap-1">
                  {columns.map((col, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-[var(--color-text-muted)]">{col.name}</span>
                      <span className="text-[var(--color-primary)] font-mono text-xs opacity-80">{col.type}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
