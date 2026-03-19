import { useEffect, useState } from 'react';
import { Database } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: any; error: any };
  refreshTrigger: number;
}

export function SchemaViewer({ execQuery, refreshTrigger }: SchemaViewerProps) {
  const [schema, setSchema] = useState<{ [table: string]: string[] }>({});

  useEffect(() => {
    try {
      // Obtener todas las tablas
      const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (!res.error && res.results && res.results.length > 0) {
        const tables = res.results[0].values.flat();
        const newSchema: { [table: string]: string[] } = {};

        // Para cada tabla, obtener sus columnas
        for (const table of tables) {
          const tableInfo = execQuery(`PRAGMA table_info("${table}");`);
          if (!tableInfo.error && tableInfo.results && tableInfo.results.length > 0) {
            // El resultado de pragma table_info tiene las columnas en la segunda columna de values (index 1 es 'name')
            // form: [cid, name, type, notnull, dflt_value, pk]
            const columns = tableInfo.results[0].values.map((row: any[]) => `${row[1]} (${row[2]})`);
            newSchema[table] = columns;
          } else {
            newSchema[table] = [];
          }
        }
        setSchema(newSchema);
      } else {
        setSchema({});
      }
    } catch (e) {
      console.error("Failed to read schema:", e);
    }
  }, [execQuery, refreshTrigger]);

  const tables = Object.keys(schema);

  if (tables.length === 0) {
    return (
      <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md p-4 text-center">
        <Database className="mx-auto mb-2 text-[var(--color-text-muted)]" size={32} />
        <p className="text-sm text-[var(--color-text-muted)]">No hay tablas en la base de datos.</p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md p-4 overflow-y-auto max-h-full">
      <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-4">
        <Database size={16} /> Esquema de la Base de Datos
      </h3>
      <div className="flex flex-col gap-4">
        {tables.map(table => (
          <div key={table} className="border border-[var(--color-border)] rounded overflow-hidden">
            <div className="bg-[var(--color-dark-bg)] px-3 py-2 font-mono text-sm text-[var(--color-primary)] font-bold border-b border-[var(--color-border)]">
              {table}
            </div>
            <ul className="px-3 py-2 bg-[var(--color-dark-panel)]">
              {schema[table].map((col, idx) => (
                <li key={idx} className="text-sm font-mono text-[var(--color-text-main)] mb-1 last:mb-0 ml-2 before:content-['-'] before:mr-2 before:text-[var(--color-text-muted)]">
                  {col}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
