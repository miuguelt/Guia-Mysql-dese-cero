import { useEffect, useState } from 'react';
import { Database } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => any[] | null;
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    // Leer todas las tablas que el usuario creó
    const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

    if (tablesRes && tablesRes.length > 0) {
      const tables = tablesRes[0].values.map((row: any[]) => row[0]);

      const newSchema = tables.map((tableName: string) => {
        // Para cada tabla, obtener la información de las columnas
        const colsRes = execQuery(`PRAGMA table_info("${tableName}");`);

        const columns = colsRes && colsRes.length > 0
          ? colsRes[0].values.map((row: any[]) => ({ name: row[1], type: row[2] }))
          : [];

        return { name: tableName, columns };
      });

      setSchema(newSchema);
    } else {
      setSchema([]);
    }
  }, [execQuery, lastRun]);

  if (schema.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-muted)] gap-2 bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg p-6">
        <Database size={32} className="opacity-50" />
        <p className="text-sm">La base de datos está vacía.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)] flex items-center justify-between">
        <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">Esquema Actual (ER)</span>
      </div>
      <div className="flex-1 overflow-auto p-4 flex flex-wrap gap-4 items-start">
        {schema.map((table) => (
          <div key={table.name} className="min-w-[200px] border border-[var(--color-border)] rounded-md overflow-hidden bg-[var(--color-dark-bg)] shadow-sm">
            <div className="bg-[var(--color-primary)]/20 px-3 py-2 border-b border-[var(--color-border)]">
              <span className="font-mono text-sm font-bold text-[var(--color-primary)]">{table.name}</span>
            </div>
            <ul className="py-1">
              {table.columns.map((col) => (
                <li key={col.name} className="px-3 py-1 flex justify-between text-xs font-mono">
                  <span className="text-[var(--color-text-main)]">{col.name}</span>
                  <span className="text-[var(--color-text-muted)] opacity-70 ml-4">{col.type}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
