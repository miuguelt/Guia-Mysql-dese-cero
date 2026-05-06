import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';
import { Database, Table } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: {
    cid: number;
    name: string;
    type: string;
    notnull: number;
    dflt_value: any;
    pk: number;
  }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [tables, setTables] = useState<TableSchema[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setError(null);
      // Obtener todas las tablas del usuario
      const tablesResult = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (!tablesResult || tablesResult.length === 0) {
        setTables([]);
        return;
      }

      const tableNames = tablesResult[0].values.map((row) => row[0] as string);
      const schemaData: TableSchema[] = [];

      for (const name of tableNames) {
        // Obtener la información de las columnas para cada tabla
        const columnsResult = execQuery(`PRAGMA table_info("${name}");`);
        if (columnsResult && columnsResult.length > 0) {
          const columns = columnsResult[0].values.map(row => ({
            cid: row[0] as number,
            name: row[1] as string,
            type: row[2] as string,
            notnull: row[3] as number,
            dflt_value: row[4],
            pk: row[5] as number,
          }));
          schemaData.push({ name, columns });
        } else {
          schemaData.push({ name, columns: [] });
        }
      }

      setTables(schemaData);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Error desconocido al cargar el esquema.');
      }
    }
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg h-full overflow-y-auto flex flex-col">
      <div className="flex items-center gap-2 mb-6 text-[var(--color-primary)]">
        <Database size={24} />
        <h3 className="text-xl font-bold">Esquema de la Base de Datos</h3>
      </div>

      {error && (
        <div className="text-[var(--color-error)] mb-4 text-sm bg-[var(--color-error)]/10 p-3 rounded border border-[var(--color-error)]/50">
          {error}
        </div>
      )}

      {tables.length === 0 ? (
        <div className="text-[var(--color-text-muted)] text-sm italic p-4 text-center bg-[var(--color-dark-bg)] rounded border border-[var(--color-border)]">
          No hay tablas en la base de datos.
          <br/>
          ¡Usa <code>CREATE TABLE</code> para crear una!
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {tables.map((table) => (
            <div key={table.name} className="bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)] overflow-hidden">
              <div className="px-4 py-2 border-b border-[var(--color-border)] bg-[var(--color-dark-panel)] flex items-center gap-2">
                <Table size={16} className="text-[var(--color-primary)]" />
                <span className="font-semibold">{table.name}</span>
              </div>
              <div className="p-3">
                {table.columns.length === 0 ? (
                   <span className="text-xs text-[var(--color-text-muted)] italic">Sin columnas</span>
                ) : (
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="text-xs text-[var(--color-text-muted)] uppercase border-b border-[var(--color-border)]">
                        <th className="pb-2 font-medium">Nombre</th>
                        <th className="pb-2 font-medium">Tipo</th>
                        <th className="pb-2 font-medium">PK</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border)]">
                      {table.columns.map((col) => (
                        <tr key={col.name}>
                          <td className="py-2 text-[var(--color-text-main)] font-mono text-xs">{col.name}</td>
                          <td className="py-2 text-[var(--color-text-muted)] font-mono text-xs">{col.type}</td>
                          <td className="py-2">
                            {col.pk === 1 && <span className="text-[var(--color-primary)] text-xs font-bold">PK</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
