import { useEffect, useState } from 'react';
import { Database, Table } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null, error: string | null };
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
    // Read all tables from sqlite_master
    const { results: masterRes, error: masterErr } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

    if (masterErr || !masterRes || masterRes.length === 0 || masterRes[0].values.length === 0) {
      setTables([]);
      return;
    }

    const tableNames = masterRes[0].values.map(row => row[0] as string);

    const newTables: TableInfo[] = [];

    for (const tableName of tableNames) {
      const { results: tableInfoRes } = execQuery(`PRAGMA table_info("${tableName}");`);

      if (tableInfoRes && tableInfoRes.length > 0) {
        const columns: ColumnInfo[] = tableInfoRes[0].values.map(row => ({
          cid: row[0] as number,
          name: row[1] as string,
          type: row[2] as string,
          notnull: row[3] as number,
          dflt_value: row[4],
          pk: row[5] as number,
        }));

        newTables.push({ name: tableName, columns });
      }
    }

    setTables(newTables);
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg h-full overflow-y-auto">
      <div className="flex items-center gap-2 mb-6">
        <Database className="text-[var(--color-primary)]" size={24} />
        <h3 className="text-xl font-bold text-[var(--color-primary)]">Esquema de la Base de Datos</h3>
      </div>

      {tables.length === 0 ? (
        <p className="text-[var(--color-text-muted)] text-sm italic">
          La base de datos está vacía. Ejecuta sentencias CREATE TABLE para comenzar.
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          {tables.map(table => (
            <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-bg)] px-4 py-2 border-b border-[var(--color-border)] flex items-center gap-2">
                <Table size={16} className="text-[var(--color-text-muted)]" />
                <span className="font-semibold text-sm">{table.name}</span>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--color-dark-panel)] text-[var(--color-text-muted)]">
                  <tr>
                    <th className="px-4 py-1.5 font-medium border-b border-[var(--color-border)]">Columna</th>
                    <th className="px-4 py-1.5 font-medium border-b border-[var(--color-border)]">Tipo</th>
                    <th className="px-4 py-1.5 font-medium border-b border-[var(--color-border)]">Atributos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-dark-bg)]/50">
                  {table.columns.map(col => (
                    <tr key={col.name}>
                      <td className="px-4 py-1.5 font-mono text-[var(--color-primary)]">{col.name}</td>
                      <td className="px-4 py-1.5 text-[var(--color-text-muted)]">{col.type || 'UNKNOWN'}</td>
                      <td className="px-4 py-1.5 text-[var(--color-text-muted)] flex gap-2">
                        {col.pk === 1 && <span className="bg-[var(--color-primary)]/20 text-[var(--color-primary)] px-1.5 rounded-sm text-[10px] font-bold">PK</span>}
                        {col.notnull === 1 && <span className="bg-[var(--color-error)]/20 text-[var(--color-error)] px-1.5 rounded-sm text-[10px] font-bold">NN</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
