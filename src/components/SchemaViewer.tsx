import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';
import { Database, Table } from 'lucide-react';

interface SchemaViewerProps {
  lastRun: number;
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
}

interface TableInfo {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ lastRun, execQuery }: SchemaViewerProps) {
  const [tables, setTables] = useState<TableInfo[]>([]);

  useEffect(() => {
    // We only want to fetch the schema if the execQuery is available and something has run.
    const { results } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

    if (results && results.length > 0) {
      const tableNames = results[0].values.map(row => row[0] as string);

      const schemaData = tableNames.map(tableName => {
        const { results: colResults } = execQuery(`PRAGMA table_info("${tableName}");`);
        let columns: { name: string; type: string }[] = [];

        if (colResults && colResults.length > 0) {
          columns = colResults[0].values.map(colRow => ({
            name: colRow[1] as string,
            type: colRow[2] as string
          }));
        }

        return { name: tableName, columns };
      });

      setTables(schemaData);
    } else {
      setTables([]);
    }
  }, [lastRun, execQuery]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg h-full overflow-y-auto">
      <div className="flex items-center gap-2 mb-6 text-[var(--color-primary)] border-b border-[var(--color-border)] pb-4">
        <Database size={24} />
        <h3 className="text-xl font-bold">Esquema de la Base de Datos</h3>
      </div>

      {tables.length === 0 ? (
        <div className="text-[var(--color-text-muted)] text-sm italic">
          No hay tablas creadas todavía. Usa CREATE TABLE para empezar.
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {tables.map(table => (
            <div key={table.name} className="border border-[var(--color-border)] rounded-md bg-[var(--color-dark-bg)] overflow-hidden">
              <div className="bg-[var(--color-primary)]/10 px-4 py-2 border-b border-[var(--color-border)] flex items-center gap-2">
                <Table size={16} className="text-[var(--color-primary)]" />
                <span className="font-semibold text-[var(--color-text-main)]">{table.name}</span>
              </div>
              <div className="p-3">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="text-[var(--color-text-muted)] uppercase tracking-wider text-xs">
                      <th className="px-2 py-1 font-medium">Columna</th>
                      <th className="px-2 py-1 font-medium">Tipo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {table.columns.map(col => (
                      <tr key={col.name} className="border-t border-[var(--color-border)]/50">
                        <td className="px-2 py-1.5 text-[var(--color-text-main)] font-mono text-xs">{col.name}</td>
                        <td className="px-2 py-1.5 text-[var(--color-primary)] font-mono text-xs">{col.type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
