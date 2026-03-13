import { useState, useEffect } from 'react';
import { Database } from 'sql.js';

interface SchemaViewerProps {
  db: Database | null;
  refreshTrigger: number;
}

interface ColumnInfo {
  cid: number;
  name: string;
  type: string;
  notnull: number;
  dflt_value: any;
  pk: number;
}

interface TableInfo {
  name: string;
  columns: ColumnInfo[];
}

export function SchemaViewer({ db, refreshTrigger }: SchemaViewerProps) {
  const [tables, setTables] = useState<TableInfo[]>([]);

  useEffect(() => {
    if (!db) return;

    try {
      // Get all tables except sqlite specific ones
      const tablesResult = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (tablesResult.length > 0 && tablesResult[0].values) {
        const tableNames = tablesResult[0].values.map(v => v[0] as string);

        const tablesData: TableInfo[] = [];

        for (const tableName of tableNames) {
          // Use PRAGMA table_info to get columns
          const colsResult = db.exec(`PRAGMA table_info('${tableName}');`);

          if (colsResult.length > 0 && colsResult[0].values) {
            const columns = colsResult[0].values.map(row => ({
              cid: row[0] as number,
              name: row[1] as string,
              type: row[2] as string,
              notnull: row[3] as number,
              dflt_value: row[4],
              pk: row[5] as number,
            }));

            tablesData.push({
              name: tableName,
              columns
            });
          }
        }

        setTables(tablesData);
      } else {
        setTables([]);
      }
    } catch (err) {
      console.error("Error reading schema:", err);
    }
  }, [db, refreshTrigger]);

  if (tables.length === 0) {
    return (
      <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg h-full flex items-center justify-center flex-col text-center">
        <h3 className="text-xl font-bold mb-4 text-[var(--color-primary)]">Explorador Libre</h3>
        <p className="text-[var(--color-text-muted)]">
          La base de datos está vacía. Crea tablas usando <code className="bg-[var(--color-dark-bg)] px-1 rounded text-[var(--color-text-main)]">CREATE TABLE</code> en el editor.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg h-full overflow-y-auto flex flex-col">
      <h3 className="text-xl font-bold mb-6 text-[var(--color-primary)]">Esquema de Base de Datos</h3>

      <div className="flex flex-col gap-6">
        {tables.map(table => (
          <div key={table.name} className="bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)] overflow-hidden shadow-inner">
            <div className="px-4 py-2 border-b border-[var(--color-border)] bg-[var(--color-primary)]/10">
              <span className="font-bold text-[var(--color-primary)]">Tabla: {table.name}</span>
            </div>
            <div className="p-4">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="text-[var(--color-text-muted)] uppercase tracking-wider border-b border-[var(--color-border)]/50">
                    <th className="pb-2 font-medium">Columna</th>
                    <th className="pb-2 font-medium">Tipo</th>
                    <th className="pb-2 font-medium">PK</th>
                  </tr>
                </thead>
                <tbody>
                  {table.columns.map(col => (
                    <tr key={col.name} className="border-b border-[var(--color-border)]/20 last:border-0">
                      <td className="py-2 text-[var(--color-text-main)] font-medium">
                        {col.name}
                        {col.notnull === 1 && <span className="text-[var(--color-error)] ml-1" title="NOT NULL">*</span>}
                      </td>
                      <td className="py-2 text-[var(--color-primary)] opacity-80">{col.type}</td>
                      <td className="py-2 text-[var(--color-success)]">{col.pk === 1 ? '🔑' : ''}</td>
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
