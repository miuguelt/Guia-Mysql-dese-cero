import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';
import { Database, Table } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  useEffect(() => {
    // We query sqlite_master to get all tables
    const { results } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name != 'sqlite_sequence'");

    if (results && results.length > 0) {
      const tableNames = results[0].values.map(row => row[0] as string);
      const newSchemas: TableSchema[] = [];

      for (const tableName of tableNames) {
        // Query PRAGMA table_info to get columns for each table
        const { results: infoResults } = execQuery(`PRAGMA table_info("${tableName}")`);
        if (infoResults && infoResults.length > 0) {
          const columns = infoResults[0].values.map(row => ({
            name: row[1] as string,
            type: row[2] as string
          }));
          newSchemas.push({ name: tableName, columns });
        } else {
          newSchemas.push({ name: tableName, columns: [] });
        }
      }
      setSchemas(newSchemas);
    } else {
      setSchemas([]);
    }
  }, [execQuery, lastRun]);

  if (schemas.length === 0) {
    return (
      <div className="bg-[var(--color-dark-panel)] p-4 rounded-md border border-[var(--color-border)] shadow-md flex items-center justify-center min-h-[150px]">
        <p className="text-[var(--color-text-muted)] text-sm">La base de datos está vacía.</p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-dark-panel)] p-4 rounded-md border border-[var(--color-border)] shadow-md">
      <div className="flex items-center gap-2 mb-4 text-[var(--color-primary)]">
        <Database size={20} />
        <h3 className="text-lg font-bold">Esquema Actual</h3>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {schemas.map(schema => (
          <div key={schema.name} className="border border-[var(--color-border)] rounded overflow-hidden">
            <div className="bg-[var(--color-dark-bg)] px-3 py-2 flex items-center gap-2 border-b border-[var(--color-border)]">
              <Table size={16} className="text-[var(--color-text-muted)]" />
              <span className="font-semibold text-sm">{schema.name}</span>
            </div>
            <div className="p-2 bg-[var(--color-dark-panel)]">
              {schema.columns.map((col, idx) => (
                <div key={idx} className="flex justify-between text-xs py-1 px-2 hover:bg-[var(--color-dark-bg)] rounded">
                  <span className="text-[var(--color-text-main)]">{col.name}</span>
                  <span className="text-[var(--color-text-muted)] uppercase text-[10px]">{col.type}</span>
                </div>
              ))}
              {schema.columns.length === 0 && (
                <div className="text-xs text-[var(--color-text-muted)] italic px-2">Sin columnas</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
