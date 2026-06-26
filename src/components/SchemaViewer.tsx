import { useState, useEffect } from 'react';
import { Database, Table } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  lastRun: number;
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

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [tables, setTables] = useState<TableInfo[]>([]);

  useEffect(() => {
    // Buscar todas las tablas
    const masterQuery = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

    if (masterQuery && masterQuery.length > 0 && masterQuery[0].values.length > 0) {
      const tableNames = masterQuery[0].values.map(row => row[0] as string);

      const tablesData: TableInfo[] = [];

      for (const tableName of tableNames) {
        const pragmaQuery = execQuery(`PRAGMA table_info("${tableName}");`);
        if (pragmaQuery && pragmaQuery.length > 0) {
          const cols = pragmaQuery[0].values.map(row => ({
            cid: row[0] as number,
            name: row[1] as string,
            type: row[2] as string,
            notnull: row[3] as number,
            dflt_value: row[4],
            pk: row[5] as number,
          }));

          tablesData.push({
            name: tableName,
            columns: cols
          });
        }
      }

      setTables(tablesData);
    } else {
      setTables([]);
    }
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg h-full overflow-y-auto">
      <div className="flex items-center gap-2 mb-6 text-[var(--color-primary)]">
        <Database size={24} />
        <h3 className="text-xl font-bold">Esquema de la Base de Datos</h3>
      </div>

      <p className="text-[var(--color-text-main)] mb-6">
        Estás en el modo <strong className="text-[var(--color-primary)]">Explorador Libre</strong>.
        Aquí puedes ver las tablas que has creado en tiempo real.
      </p>

      {tables.length === 0 ? (
        <div className="bg-[var(--color-dark-bg)] p-8 rounded-md border border-dashed border-[var(--color-border)] text-center text-[var(--color-text-muted)]">
          <p>No hay tablas creadas actualmente.</p>
          <p className="text-sm mt-2">Prueba ejecutando: <code>CREATE TABLE usuarios (id INTEGER, nombre TEXT);</code></p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {tables.map(table => (
            <div key={table.name} className="bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)] overflow-hidden">
              <div className="bg-[var(--color-dark-panel)] px-4 py-2 border-b border-[var(--color-border)] flex items-center gap-2">
                <Table size={16} className="text-[var(--color-primary)]" />
                <h4 className="font-bold">{table.name}</h4>
              </div>
              <div className="p-0">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[var(--color-dark-panel)]/50 text-[var(--color-text-muted)] text-xs uppercase">
                    <tr>
                      <th className="px-4 py-2">Columna</th>
                      <th className="px-4 py-2">Tipo</th>
                      <th className="px-4 py-2">PK</th>
                    </tr>
                  </thead>
                  <tbody>
                    {table.columns.map((col, idx) => (
                      <tr key={idx} className="border-t border-[var(--color-border)]/50">
                        <td className="px-4 py-2 font-mono text-[var(--color-text-main)]">{col.name}</td>
                        <td className="px-4 py-2 text-[var(--color-text-muted)]">{col.type}</td>
                        <td className="px-4 py-2">
                          {col.pk === 1 ? (
                            <span className="text-[var(--color-primary)] font-bold text-xs bg-[var(--color-primary)]/10 px-2 py-1 rounded">PK</span>
                          ) : null}
                        </td>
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
