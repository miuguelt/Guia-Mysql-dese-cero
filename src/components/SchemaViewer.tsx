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
  const { execQuery, isReady } = useDatabase();
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    if (!isReady) return;

    try {
      // 1. Get all user tables
      const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (!tablesRes || tablesRes.length === 0) {
        setSchema([]);
        return;
      }

      const tableNames = tablesRes[0].values.map((v: any[]) => v[0]);

      // 2. Get columns for each table
      const fullSchema: TableSchema[] = tableNames.map((tableName: string) => {
        const columnsRes = execQuery(`PRAGMA table_info('${tableName}');`);
        let columns: { name: string; type: string }[] = [];

        if (columnsRes && columnsRes.length > 0) {
          columns = columnsRes[0].values.map((v: any[]) => ({
            name: v[1], // Column name is typically at index 1 in PRAGMA table_info
            type: v[2]  // Column type is typically at index 2
          }));
        }

        return {
          name: tableName,
          columns
        };
      });

      setSchema(fullSchema);
    } catch (err) {
      console.error("Error fetching schema:", err);
      setSchema([]);
    }
  }, [isReady, lastRun, execQuery]);

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg overflow-hidden flex flex-col mt-6">
      <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)] flex items-center gap-2">
        <Database size={16} className="text-[var(--color-text-muted)]" />
        <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">Esquema de la Base de Datos</span>
      </div>

      <div className="p-4 bg-[var(--color-dark-bg)] max-h-64 overflow-y-auto">
        {schema.length === 0 ? (
          <div className="text-sm text-[var(--color-text-muted)] italic">
            No hay tablas creadas. ¡Crea una tabla para empezar!
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {schema.map((table) => (
              <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
                <div className="bg-[var(--color-dark-panel)] px-3 py-2 text-sm font-bold text-[var(--color-primary)] border-b border-[var(--color-border)]">
                  {table.name}
                </div>
                <div className="bg-[var(--color-dark-bg)] p-2 flex flex-col gap-1">
                  {table.columns.map((col) => (
                    <div key={col.name} className="flex items-center justify-between text-xs px-2 py-1 hover:bg-[var(--color-dark-panel)] rounded transition-colors">
                      <span className="font-mono text-[var(--color-text-main)]">{col.name}</span>
                      <span className="text-[var(--color-text-muted)] uppercase">{col.type}</span>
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
