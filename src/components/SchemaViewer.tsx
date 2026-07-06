import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';
import { Database, Table } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  lastRun: number;
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<{tableName: string, columns: {cid: number, name: string, type: string, notnull: number, dflt_value: any, pk: number}[]}[]>([]);

  useEffect(() => {
    try {
      const tablesResult = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (!tablesResult || tablesResult.length === 0 || tablesResult[0].values.length === 0) {
        setSchema([]);
        return;
      }

      const tables = tablesResult[0].values.map((row: any) => row[0]);
      const newSchema = [];

      for (const table of tables) {
        const columnsResult = execQuery(`PRAGMA table_info("${table}");`);
        if (columnsResult && columnsResult.length > 0) {
          const columns = columnsResult[0].values.map((row: any) => ({
            cid: row[0],
            name: row[1],
            type: row[2],
            notnull: row[3],
            dflt_value: row[4],
            pk: row[5]
          }));
          newSchema.push({ tableName: table, columns });
        }
      }

      setSchema(newSchema);
    } catch (e) {
      console.error("Error loading schema:", e);
      setSchema([]);
    }
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg h-full overflow-y-auto">
      <div className="flex items-center gap-2 mb-6">
        <Database className="text-[var(--color-primary)]" size={24} />
        <h3 className="text-xl font-bold text-[var(--color-primary)]">Esquema de la Base de Datos</h3>
      </div>

      {schema.length === 0 ? (
        <div className="text-[var(--color-text-muted)] text-sm italic border border-dashed border-[var(--color-border)] p-4 rounded-md text-center">
          La base de datos está vacía. Crea algunas tablas para verlas aquí.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {schema.map((table) => (
            <div key={table.tableName} className="border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-bg)] px-3 py-2 flex items-center gap-2 border-b border-[var(--color-border)]">
                <Table size={16} className="text-[var(--color-text-muted)]" />
                <span className="font-mono text-sm font-bold">{table.tableName}</span>
              </div>
              <ul className="bg-[var(--color-dark-panel)] p-2">
                {table.columns.map((col) => (
                  <li key={col.cid} className="flex justify-between items-center text-xs font-mono py-1 border-b border-[var(--color-border)] last:border-0 px-2 hover:bg-[var(--color-dark-bg)]">
                    <span className="text-[var(--color-text-main)] flex items-center gap-2">
                      {col.pk === 1 && <span className="text-yellow-500 text-[10px]" title="Primary Key">🔑</span>}
                      {col.name}
                    </span>
                    <span className="text-[var(--color-text-muted)]">{col.type}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
