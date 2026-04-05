import { useState, useEffect } from 'react';
import { useDatabase } from '../hooks/useDatabase';

interface TableSchema {
  name: string;
  columns: { cid: number; name: string; type: string; notnull: number; dflt_value: any; pk: number }[];
}

interface SchemaViewerProps {
  lastRun: number;
}

export function SchemaViewer({ lastRun }: SchemaViewerProps) {
  const { isReady, execQuery } = useDatabase();
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  useEffect(() => {
    if (!isReady) return;

    // Fetch all user tables
    const result = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
    if (result.results && result.results.length > 0 && result.results[0].values) {
      const tables = result.results[0].values.map((row) => row[0] as string);

      const tablesWithColumns = tables.map(tableName => {
        const columnsResult = execQuery(`PRAGMA table_info("${tableName}")`);
        let columns: TableSchema['columns'] = [];

        if (columnsResult.results && columnsResult.results.length > 0) {
          // Map to correct object structure
          columns = columnsResult.results[0].values.map(col => ({
            cid: col[0] as number,
            name: col[1] as string,
            type: col[2] as string,
            notnull: col[3] as number,
            dflt_value: col[4],
            pk: col[5] as number
          }));
        }

        return { name: tableName, columns };
      });

      setSchemas(tablesWithColumns);
    } else {
      setSchemas([]);
    }
  }, [isReady, execQuery, lastRun]);

  if (schemas.length === 0) {
    return (
      <div className="p-4 bg-[var(--color-dark-bg)] text-[var(--color-text-muted)] text-sm rounded-md border border-[var(--color-border)]">
        No hay tablas en la base de datos.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Esquema Actual</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {schemas.map(table => (
          <div key={table.name} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md overflow-hidden shadow-md">
            <div className="bg-[var(--color-dark-panel)] border-b border-[var(--color-border)] px-3 py-2 font-mono font-semibold text-[var(--color-primary)] flex items-center justify-between">
              <span>{table.name}</span>
            </div>
            <div className="p-2">
              <table className="w-full text-xs text-left">
                <tbody>
                  {table.columns.map(col => (
                    <tr key={col.cid} className="border-b border-[var(--color-border)] last:border-0">
                      <td className="py-1 px-2 font-mono">
                        {col.pk === 1 && <span className="text-yellow-500 mr-1" title="Primary Key">🔑</span>}
                        {col.name}
                      </td>
                      <td className="py-1 px-2 text-[var(--color-text-muted)] font-mono">{col.type}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}