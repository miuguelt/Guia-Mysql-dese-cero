import { useState, useEffect } from 'react';
import { Database, Table as TableIcon } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null, error: string | null };
  lastRun: number;
}

interface Column {
  cid: number;
  name: string;
  type: string;
  notnull: number;
  dflt_value: string | null;
  pk: number;
}

interface TableSchema {
  name: string;
  columns: Column[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  useEffect(() => {
    const fetchSchema = () => {
      const { results: tablesRes, error: tablesErr } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
      if (tablesErr || !tablesRes || tablesRes.length === 0) {
        setSchemas([]);
        return;
      }

      const tableNames = tablesRes[0].values.map(row => row[0] as string);
      const newSchemas: TableSchema[] = [];

      for (const tableName of tableNames) {
        const { results: columnsRes, error: columnsErr } = execQuery(`PRAGMA table_info("${tableName}")`);
        if (!columnsErr && columnsRes && columnsRes.length > 0) {
          const columns = columnsRes[0].values.map(row => ({
            cid: row[0] as number,
            name: row[1] as string,
            type: row[2] as string,
            notnull: row[3] as number,
            dflt_value: row[4] as string | null,
            pk: row[5] as number
          }));
          newSchemas.push({ name: tableName, columns });
        }
      }

      setSchemas(newSchemas);
    };

    fetchSchema();
  }, [execQuery, lastRun]);

  if (schemas.length === 0) {
    return (
      <div className="bg-[var(--color-dark-panel)] p-4 rounded-md border border-[var(--color-border)] shadow-sm flex items-center gap-3 text-[var(--color-text-muted)]">
        <Database size={20} />
        <span className="text-sm">La base de datos está vacía. Crea algunas tablas.</span>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-dark-panel)] p-4 rounded-md border border-[var(--color-border)] shadow-sm">
      <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-4 flex items-center gap-2">
        <Database size={16} />
        Estructura de la Base de Datos
      </h3>
      <div className="flex flex-col gap-4">
        {schemas.map(schema => (
          <div key={schema.name} className="border border-[var(--color-border)] rounded-md overflow-hidden bg-[var(--color-dark-bg)]">
            <div className="bg-[var(--color-primary)]/10 px-3 py-2 flex items-center gap-2 border-b border-[var(--color-border)]">
              <TableIcon size={16} className="text-[var(--color-primary)]" />
              <span className="font-semibold text-sm text-[var(--color-primary)]">{schema.name}</span>
            </div>
            <div className="p-2">
              {schema.columns.map(col => (
                <div key={col.cid} className="flex justify-between items-center text-sm py-1 px-2 hover:bg-[var(--color-dark-panel)] rounded">
                  <span className="font-mono text-[var(--color-text-main)] flex items-center gap-2">
                    {col.name}
                    {col.pk === 1 && <span className="text-xs bg-yellow-500/20 text-yellow-500 px-1.5 py-0.5 rounded">PK</span>}
                  </span>
                  <span className="text-xs text-[var(--color-text-muted)] font-mono">{col.type}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
