import { useState, useEffect } from 'react';
import { Database, Table } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  lastRun: number;
  execQuery: (query: string) => { results: QueryResults[] | null, error: string | null };
}

export function SchemaViewer({ lastRun, execQuery }: SchemaViewerProps) {
  const [schema, setSchema] = useState<{ [table: string]: string[] }>({});

  useEffect(() => {
    // Only fetch tables that are not sqlite internal tables
    const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

    if (res.results && res.results.length > 0) {
      const tables = res.results[res.results.length - 1].values.map(row => row[0] as string);
      const newSchema: { [table: string]: string[] } = {};

      tables.forEach(table => {
        const tableInfoRes = execQuery(`PRAGMA table_info("${table}");`);
        if (tableInfoRes.results && tableInfoRes.results.length > 0) {
          // table_info returns: cid, name, type, notnull, dflt_value, pk
          // The name is the 2nd column (index 1)
          const cols = tableInfoRes.results[tableInfoRes.results.length - 1].values.map(row => `${row[1]} (${row[2]})`);
          newSchema[table] = cols;
        } else {
          newSchema[table] = [];
        }
      });
      setSchema(newSchema);
    } else {
      setSchema({});
    }
  }, [lastRun, execQuery]);

  const tables = Object.keys(schema);

  if (tables.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-muted)] p-6 text-center">
        <Database size={48} className="mb-4 opacity-50" />
        <p>No hay tablas en la base de datos.</p>
        <p className="text-sm mt-2">Ejecuta código DDL (CREATE TABLE) para comenzar.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {tables.map(table => (
        <div key={table} className="bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)] overflow-hidden">
          <div className="bg-[var(--color-primary)]/10 px-4 py-2 border-b border-[var(--color-border)] flex items-center gap-2">
            <Table size={16} className="text-[var(--color-primary)]" />
            <span className="font-bold text-[var(--color-text-main)]">{table}</span>
          </div>
          <ul className="p-2">
            {schema[table].map((col, idx) => (
              <li key={idx} className="px-2 py-1 text-sm text-[var(--color-text-muted)] border-b border-[var(--color-border)] last:border-0 font-mono flex items-center before:content-['•'] before:mr-2 before:text-[var(--color-primary)]">
                {col}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
