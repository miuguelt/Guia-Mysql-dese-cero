import { useState, useEffect } from 'react';
import { Database, Table } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  useEffect(() => {
    // Buscar tablas del usuario
    const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    if (!res || res.length === 0) {
      setSchemas([]);
      return;
    }

    const tableNames = res[0].values.map(row => String(row[0]));

    const newSchemas: TableSchema[] = [];
    for (const name of tableNames) {
      const colRes = execQuery(`PRAGMA table_info("${name}");`);
      if (colRes && colRes.length > 0) {
        // PRAGMA table_info returns: cid, name, type, notnull, dflt_value, pk
        const columns = colRes[0].values.map(row => ({
          name: String(row[1]),
          type: String(row[2])
        }));
        newSchemas.push({ name, columns });
      } else {
        newSchemas.push({ name, columns: [] });
      }
    }

    setSchemas(newSchemas);
  }, [execQuery, lastRun]);

  return (
    <div className="flex flex-col h-full bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)] flex items-center gap-2">
        <Database size={18} className="text-[var(--color-primary)]" />
        <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">Esquema Actual</span>
      </div>

      <div className="flex-1 overflow-auto p-4 bg-[var(--color-dark-bg)]">
        {schemas.length === 0 ? (
          <div className="flex items-center justify-center h-full text-[var(--color-text-muted)] text-sm">
            No hay tablas en la base de datos.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {schemas.map(schema => (
              <div key={schema.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
                <div className="bg-[var(--color-dark-panel)] px-3 py-2 border-b border-[var(--color-border)] flex items-center gap-2">
                  <Table size={16} className="text-[var(--color-text-muted)]" />
                  <span className="font-semibold text-sm">{schema.name}</span>
                </div>
                <div className="p-2">
                  {schema.columns.map(col => (
                    <div key={col.name} className="flex justify-between text-xs py-1 px-2 hover:bg-[var(--color-dark-panel)] rounded">
                      <span className="font-mono text-[var(--color-primary)]">{col.name}</span>
                      <span className="text-[var(--color-text-muted)]">{col.type}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
