import { useState, useEffect } from 'react';
import { Database } from 'lucide-react';
import { type QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  lastRun: number;
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<{ [tableName: string]: string[] }>({});

  useEffect(() => {
    // 1. Obtener lista de tablas
    const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");

    if (tablesRes && tablesRes.length > 0) {
      const tables = tablesRes[0].values.map(row => String(row[0]));
      const newSchema: { [tableName: string]: string[] } = {};

      // 2. Obtener columnas de cada tabla
      for (const table of tables) {
        // En un entorno real se usarían prepared statements o escape de nombres, pero aquí sqlite_master provee nombres limpios.
        const colsRes = execQuery(`PRAGMA table_info("${table}")`);
        if (colsRes && colsRes.length > 0) {
          // El formato de table_info tiene: cid, name, type, notnull, dflt_value, pk
          // Índice 1 es 'name', índice 2 es 'type'
          newSchema[table] = colsRes[0].values.map(row => `${row[1]} (${row[2] || 'ANY'})`);
        } else {
          newSchema[table] = [];
        }
      }
      setSchema(newSchema);
    } else {
      setSchema({});
    }
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg p-4">
      <div className="flex items-center gap-2 mb-4 text-[var(--color-text-muted)] border-b border-[var(--color-border)] pb-2">
        <Database size={18} />
        <h3 className="font-semibold uppercase tracking-wider text-sm">Esquema de Base de Datos</h3>
      </div>

      {Object.keys(schema).length === 0 ? (
        <p className="text-sm text-[var(--color-text-muted)] italic">No hay tablas definidas en la base de datos.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {Object.entries(schema).map(([table, cols]) => (
            <div key={table} className="border border-[var(--color-border)] rounded overflow-hidden">
              <div className="bg-[var(--color-dark-bg)] px-3 py-1 font-mono font-bold text-sm border-b border-[var(--color-border)]">
                {table}
              </div>
              <ul className="bg-[var(--color-dark-panel)] text-sm font-mono divide-y divide-[var(--color-border)]">
                {cols.map((col, idx) => (
                  <li key={idx} className="px-3 py-1 flex items-center gap-2 text-[var(--color-text-main)]">
                    <span className="w-2 h-2 bg-[var(--color-primary)] rounded-full inline-block opacity-50"></span>
                    {col}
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
