import { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { Database } from 'lucide-react';

interface SchemaViewerProps {
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ lastRun }: SchemaViewerProps) {
  const db = useStore(state => state.db);
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    if (!db) return;

    try {
      const tablesResult = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (tablesResult.length === 0) {
        setSchema([]);
        return;
      }

      const tables = tablesResult[0].values.map(row => row[0] as string);

      const newSchema: TableSchema[] = tables.map(tableName => {
        const columnsResult = db.exec(`PRAGMA table_info("${tableName}");`);
        const columns = columnsResult.length > 0 ? columnsResult[0].values.map(col => ({
          name: col[1] as string,
          type: col[2] as string
        })) : [];

        return { name: tableName, columns };
      });

      setSchema(newSchema);
    } catch (err) {
      console.error("Error reading schema:", err);
    }
  }, [db, lastRun]);

  if (schema.length === 0) {
    return (
      <div className="p-4 text-[var(--color-text-muted)] text-sm italic flex items-center gap-2">
        <Database size={16} />
        No hay tablas en la base de datos.
      </div>
    );
  }

  return (
    <div className="p-4 overflow-y-auto h-full">
      <h3 className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase mb-4 flex items-center gap-2">
        <Database size={16} className="text-[var(--color-primary)]" />
        Esquema de Base de Datos
      </h3>
      <div className="flex flex-col gap-4">
        {schema.map(table => (
          <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
            <div className="bg-[var(--color-dark-panel)] px-3 py-2 font-mono text-sm font-bold border-b border-[var(--color-border)] text-[var(--color-primary)]">
              {table.name}
            </div>
            <div className="bg-[var(--color-dark-bg)] p-3 flex flex-col gap-1">
              {table.columns.map((col, idx) => (
                <div key={idx} className="flex justify-between text-xs font-mono">
                  <span className="text-[var(--color-text-main)]">{col.name}</span>
                  <span className="text-[var(--color-text-muted)]">{col.type}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
