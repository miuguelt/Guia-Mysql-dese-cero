import { useEffect, useState } from 'react';
import type { QueryResults } from '../types';
import { Table as TableIcon, Database as DatabaseIcon } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null, error: string | null };
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string; pk: boolean }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    try {
      const { results: masterRes } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
      const tables: TableSchema[] = [];

      if (masterRes && masterRes.length > 0 && masterRes[0].values) {
        for (const row of masterRes[0].values) {
          const tableName = row[0] as string;
          const { results: infoRes } = execQuery(`PRAGMA table_info("${tableName}")`);

          const columns = [];
          if (infoRes && infoRes.length > 0 && infoRes[0].values) {
            for (const colRow of infoRes[0].values) {
              columns.push({
                name: colRow[1] as string,
                type: colRow[2] as string,
                pk: Boolean(colRow[5]),
              });
            }
          }
          tables.push({ name: tableName, columns });
        }
      }
      setSchema(tables);
    } catch (e) {
      console.error("Failed to fetch schema", e);
    }
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg mt-6">
      <div className="flex items-center gap-2 mb-4">
        <DatabaseIcon size={20} className="text-[var(--color-primary)]" />
        <h3 className="text-xl font-bold text-[var(--color-primary)]">Esquema de la Base de Datos</h3>
      </div>

      {schema.length === 0 ? (
        <p className="text-sm text-[var(--color-text-muted)] italic">No hay tablas creadas actualmente. Usa CREATE TABLE para empezar.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {schema.map((table) => (
            <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-bg)] px-3 py-2 flex items-center gap-2 border-b border-[var(--color-border)]">
                <TableIcon size={16} className="text-[var(--color-text-muted)]" />
                <span className="font-semibold text-sm">{table.name}</span>
              </div>
              <div className="bg-[var(--color-dark-panel)] p-2">
                <ul className="text-sm">
                  {table.columns.map((col) => (
                    <li key={col.name} className="flex justify-between py-1 px-2 hover:bg-[var(--color-dark-bg)] rounded">
                      <span className="flex items-center gap-2">
                        <span className="font-mono text-[var(--color-text-main)]">{col.name}</span>
                        {col.pk && <span className="text-[10px] bg-[var(--color-primary)]/20 text-[var(--color-primary)] px-1 rounded uppercase font-bold">PK</span>}
                      </span>
                      <span className="font-mono text-[var(--color-text-muted)] text-xs">{col.type}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
