import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';
import { Database, Table } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  lastRun: number;
}

interface ColumnDef {
  name: string;
  type: string;
  pk: boolean;
}

interface TableDef {
  name: string;
  columns: ColumnDef[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [tables, setTables] = useState<TableDef[]>([]);

  useEffect(() => {
    if (!lastRun) return;

    try {
      // Get all user tables
      const tablesResult = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (!tablesResult || tablesResult.length === 0 || !tablesResult[0].values) {
        setTables([]);
        return;
      }

      const tableNames = tablesResult[0].values.map(row => row[0] as string);
      const newTables: TableDef[] = [];

      for (const name of tableNames) {
        // Get columns for each table
        const columnsResult = execQuery(`PRAGMA table_info("${name}");`);
        if (columnsResult && columnsResult.length > 0 && columnsResult[0].values) {
          const columns: ColumnDef[] = columnsResult[0].values.map(row => ({
            name: row[1] as string,
            type: row[2] as string,
            pk: Boolean(row[5])
          }));
          newTables.push({ name, columns });
        }
      }

      setTables(newTables);
    } catch (e) {
      console.error("Error fetching schema:", e);
      setTables([]);
    }
  }, [execQuery, lastRun]);

  if (tables.length === 0) {
    return (
      <div className="bg-[var(--color-dark-panel)] p-5 rounded-md border border-[var(--color-border)] shadow-md flex flex-col items-center justify-center text-[var(--color-text-muted)] h-40">
        <Database size={32} className="mb-2 opacity-50" />
        <p>No hay tablas en la base de datos.</p>
        <p className="text-sm mt-1">Usa CREATE TABLE para empezar.</p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-dark-panel)] p-5 rounded-md border border-[var(--color-border)] shadow-md">
      <div className="flex items-center gap-2 mb-4 text-[var(--color-text-main)] font-semibold border-b border-[var(--color-border)] pb-2">
        <Database size={20} className="text-[var(--color-primary)]" />
        <h3>Esquema de la Base de Datos</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {tables.map((table) => (
          <div key={table.name} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded overflow-hidden">
            <div className="bg-[var(--color-dark-panel)] px-3 py-2 font-medium text-sm flex items-center gap-2 border-b border-[var(--color-border)]">
              <Table size={16} className="text-[var(--color-primary)]" />
              {table.name}
            </div>
            <ul className="divide-y divide-[var(--color-border)]">
              {table.columns.map((col) => (
                <li key={col.name} className="px-3 py-1.5 text-xs flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    {col.pk && <span className="text-[var(--color-primary)] font-bold text-[10px]" title="Primary Key">PK</span>}
                    <span className="font-mono text-[var(--color-text-main)]">{col.name}</span>
                  </div>
                  <span className="text-[var(--color-text-muted)] text-[10px] uppercase">{col.type}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
