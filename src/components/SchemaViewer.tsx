import { useState, useEffect } from 'react';
import { useDatabase } from '../hooks/useDatabase';
import { Database, Table } from 'lucide-react';

interface SchemaViewerProps {
  lastRun: number;
}

interface ColumnInfo {
  name: string;
  type: string;
}

interface TableInfo {
  name: string;
  columns: ColumnInfo[];
}

export function SchemaViewer({ lastRun }: SchemaViewerProps) {
  const { execQuery, isReady } = useDatabase();
  const [schema, setSchema] = useState<TableInfo[]>([]);

  useEffect(() => {
    if (!isReady) return;

    // Get all tables
    const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");

    if (res.results && res.results.length > 0) {
      const tables = res.results[0].values.map(val => val[0] as string);

      const schemaData: TableInfo[] = tables.map(tableName => {
        // Get columns for each table
        const colRes = execQuery(`PRAGMA table_info("${tableName}")`);
        let columns: ColumnInfo[] = [];

        if (colRes.results && colRes.results.length > 0) {
          columns = colRes.results[0].values.map(col => ({
            name: col[1] as string,
            type: col[2] as string,
          }));
        }

        return { name: tableName, columns };
      });

      setSchema(schemaData);
    } else {
      setSchema([]);
    }
  }, [isReady, lastRun, execQuery]);

  if (schema.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-[var(--color-text-muted)] bg-[var(--color-dark-panel)] rounded-md border border-[var(--color-border)]">
        <Database size={32} className="mb-2 opacity-50" />
        <p className="text-sm">No hay tablas en la base de datos.</p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-dark-panel)] rounded-md border border-[var(--color-border)] overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)] flex items-center gap-2">
        <Database size={16} className="text-[var(--color-primary)]" />
        <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">Esquema Actual</span>
      </div>
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[300px] overflow-y-auto">
        {schema.map(table => (
          <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
            <div className="bg-[var(--color-dark-bg)] px-3 py-2 border-b border-[var(--color-border)] flex items-center gap-2">
              <Table size={14} className="text-[var(--color-text-muted)]" />
              <span className="font-semibold text-sm">{table.name}</span>
            </div>
            <div className="p-2 bg-[var(--color-dark-panel)]">
              {table.columns.map(col => (
                <div key={col.name} className="flex justify-between items-center text-xs py-1 px-2 hover:bg-[var(--color-dark-bg)] rounded">
                  <span className="text-[var(--color-text-main)]">{col.name}</span>
                  <span className="text-[var(--color-text-muted)] opacity-70 uppercase">{col.type}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
