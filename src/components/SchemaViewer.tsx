import { useState, useEffect } from 'react';
import { useDatabase } from '../hooks/useDatabase';
import { Database } from 'lucide-react';

interface SchemaViewerProps {
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ lastRun }: SchemaViewerProps) {
  const { execQuery } = useDatabase();
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    // Buscar todas las tablas
    const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");

    if (tablesRes && tablesRes.length > 0 && tablesRes[0].values.length > 0) {
      const tables = tablesRes[0].values.map(row => row[0] as string);

      const newSchema: TableSchema[] = [];
      for (const table of tables) {
        const colsRes = execQuery(`PRAGMA table_info("${table}")`);
        if (colsRes && colsRes.length > 0) {
          const columns = colsRes[0].values.map(row => ({
            name: row[1] as string,
            type: row[2] as string || 'TEXT'
          }));
          newSchema.push({ name: table, columns });
        }
      }
      setSchema(newSchema);
    } else {
      setSchema([]);
    }
  }, [lastRun, execQuery]);

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg overflow-hidden h-full flex flex-col">
      <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)] flex items-center gap-2">
        <Database size={16} className="text-[var(--color-primary)]" />
        <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">
          Esquema de Base de Datos
        </span>
      </div>
      <div className="flex-1 overflow-auto p-4 bg-[var(--color-dark-bg)] gap-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 auto-rows-max">
        {schema.length === 0 ? (
          <div className="text-[var(--color-text-muted)] col-span-full text-center py-4">
            No hay tablas en la base de datos. ¡Crea una!
          </div>
        ) : (
          schema.map(table => (
            <div key={table.name} className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md p-3">
              <h4 className="font-bold text-[var(--color-primary)] border-b border-[var(--color-border)] pb-2 mb-2 break-all">
                {table.name}
              </h4>
              <ul className="text-sm space-y-1">
                {table.columns.map(col => (
                  <li key={col.name} className="flex justify-between items-center">
                    <span className="text-[var(--color-text-main)] break-all">{col.name}</span>
                    <span className="text-xs text-[var(--color-text-muted)] uppercase shrink-0 ml-2">{col.type}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
