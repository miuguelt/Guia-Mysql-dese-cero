import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: {
    name: string;
    type: string;
    pk: boolean;
  }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    try {
      const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      const tables: TableSchema[] = [];

      if (tablesRes && tablesRes.length > 0) {
        for (const [tableName] of tablesRes[0].values) {
          const strTableName = String(tableName);
          const columnsRes = execQuery(`PRAGMA table_info("${strTableName}");`);

          const columns = [];
          if (columnsRes && columnsRes.length > 0) {
            for (const row of columnsRes[0].values) {
              columns.push({
                name: String(row[1]), // name is column 1
                type: String(row[2]), // type is column 2
                pk: Boolean(row[5]),  // pk is column 5
              });
            }
          }
          tables.push({
            name: strTableName,
            columns
          });
        }
      }
      setSchema(tables);
    } catch (err) {
      console.error("Error loading schema:", err);
    }
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg overflow-y-auto max-h-full">
      <h3 className="text-xl font-bold mb-4 text-[var(--color-primary)]">Esquema de Base de Datos</h3>

      {schema.length === 0 ? (
        <p className="text-[var(--color-text-muted)] italic">No hay tablas creadas aún.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {schema.map(table => (
            <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-bg)] px-3 py-2 border-b border-[var(--color-border)] font-semibold flex items-center justify-between">
                <span>{table.name}</span>
                <span className="text-xs text-[var(--color-text-muted)] font-normal px-2 py-0.5 bg-[var(--color-dark-panel)] rounded-full">Tabla</span>
              </div>
              <div className="p-2 bg-[var(--color-dark-panel)]">
                {table.columns.map((col, idx) => (
                  <div key={idx} className="flex justify-between items-center py-1 px-2 hover:bg-[var(--color-dark-bg)] rounded-sm text-sm">
                    <div className="flex items-center gap-2">
                      <span className={`font-mono ${col.pk ? 'text-[var(--color-primary)] font-bold' : 'text-[var(--color-text-main)]'}`}>
                        {col.name}
                      </span>
                      {col.pk && <span className="text-[10px] text-[var(--color-primary)] border border-[var(--color-primary)] rounded px-1 leading-none">PK</span>}
                    </div>
                    <span className="text-xs text-[var(--color-text-muted)] font-mono">{col.type}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
