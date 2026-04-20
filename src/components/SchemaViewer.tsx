import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
  lastRun: number;
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<{ [tableName: string]: any[] }>({});

  useEffect(() => {
    // Buscar tablas actuales
    const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");

    if (tablesRes.results && tablesRes.results.length > 0) {
      const tables = tablesRes.results[0].values.map(row => row[0] as string);
      const newSchema: { [tableName: string]: any[] } = {};

      tables.forEach(tableName => {
        // Buscar columnas de cada tabla
        const columnsRes = execQuery(`PRAGMA table_info("${tableName}")`);
        if (columnsRes.results && columnsRes.results.length > 0) {
          // Cada fila es [cid, name, type, notnull, dflt_value, pk]
          newSchema[tableName] = columnsRes.results[0].values;
        } else {
          newSchema[tableName] = [];
        }
      });
      setSchema(newSchema);
    } else {
      setSchema({});
    }
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg overflow-y-auto">
      <h3 className="text-xl font-bold mb-4 text-[var(--color-primary)]">Esquema de la Base de Datos</h3>
      {Object.keys(schema).length === 0 ? (
        <p className="text-[var(--color-text-muted)] text-sm">No hay tablas en la base de datos.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {Object.entries(schema).map(([tableName, columns]) => (
            <div key={tableName} className="border border-[var(--color-border)] rounded-md overflow-hidden shadow-sm">
              <div className="bg-[var(--color-dark-bg)] px-4 py-2 border-b border-[var(--color-border)]">
                <span className="font-bold text-[var(--color-text-main)] text-sm uppercase tracking-wider">{tableName}</span>
              </div>
              <ul className="divide-y divide-[var(--color-border)] bg-[var(--color-dark-panel)]">
                {columns.map((col, idx) => (
                  <li key={idx} className="px-4 py-2 text-sm flex justify-between">
                    <span className="text-[var(--color-text-main)]">{col[1]}</span>
                    <span className="text-[var(--color-text-muted)] text-xs font-mono">{col[2]} {col[5] ? 'PK' : ''}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
