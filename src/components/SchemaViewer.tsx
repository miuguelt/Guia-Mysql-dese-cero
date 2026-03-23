import { useState, useEffect } from 'react';
import { useDatabase } from '../hooks/useDatabase';
import { Database, Table } from 'lucide-react';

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

    // Obtener nombres de tablas
    const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    if (!tablesRes || tablesRes.length === 0) {
      setSchema([]);
      return;
    }

    const tableNames = tablesRes[0].values.map(row => row[0] as string);
    const newSchema: TableSchema[] = [];

    // Obtener columnas para cada tabla
    for (const tableName of tableNames) {
      const columnsRes = execQuery(`PRAGMA table_info(${tableName});`);
      if (columnsRes && columnsRes.length > 0) {
        // En table_info, el índice 1 es el nombre, el índice 2 es el tipo
        const columns = columnsRes[0].values.map(row => ({
          name: row[1] as string,
          type: row[2] as string
        }));
        newSchema.push({ name: tableName, columns });
      }
    }

    setSchema(newSchema);
  }, [isReady, lastRun, execQuery]);

  if (!isReady) {
    return <div className="text-sm text-[var(--color-text-muted)]">Cargando base de datos...</div>;
  }

  if (schema.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-[var(--color-text-muted)] bg-[var(--color-dark-bg)] rounded-md border border-dashed border-[var(--color-border)]">
        <Database size={32} className="mb-2 opacity-50" />
        <p className="text-sm">La base de datos está vacía.</p>
        <p className="text-xs mt-1">Crea algunas tablas para ver el esquema aquí.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {schema.map(table => (
        <div key={table.name} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md overflow-hidden">
          <div className="bg-[var(--color-primary)]/10 px-3 py-2 flex items-center gap-2 border-b border-[var(--color-border)]">
            <Table size={16} className="text-[var(--color-primary)]" />
            <span className="font-semibold text-sm text-[var(--color-primary)]">{table.name}</span>
          </div>
          <div className="p-0">
            <table className="w-full text-left text-xs">
              <tbody>
                {table.columns.map((col, idx) => (
                  <tr key={idx} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-dark-panel)]">
                    <td className="px-3 py-2 font-medium text-[var(--color-text-main)]">{col.name}</td>
                    <td className="px-3 py-2 text-[var(--color-text-muted)]">{col.type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
