import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';
import { Database, Table } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  lastRun: number;
}

interface TableInfo {
  name: string;
  type: string;
  columns: { name: string; type: string; pk: boolean }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableInfo[]>([]);

  useEffect(() => {
    try {
      // 1. Get all tables and views
      const tablesRes = execQuery(`
        SELECT name, type
        FROM sqlite_master
        WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%';
      `);

      if (!tablesRes || tablesRes.length === 0 || tablesRes[0].values.length === 0) {
        setSchema([]);
        return;
      }

      const entities = tablesRes[0].values;
      const newSchema: TableInfo[] = [];

      // 2. For each, get columns via PRAGMA table_info
      for (const [name, type] of entities) {
        if (typeof name === 'string' && typeof type === 'string') {
          const colsRes = execQuery(`PRAGMA table_info("${name}");`);
          if (colsRes && colsRes.length > 0) {
            const columns = colsRes[0].values.map(col => ({
              name: String(col[1]),
              type: String(col[2]),
              pk: col[5] === 1 || col[5] === '1'
            }));
            newSchema.push({ name, type, columns });
          }
        }
      }
      setSchema(newSchema);
    } catch (err) {
      console.error("Error loading schema:", err);
    }
  }, [execQuery, lastRun]);

  if (schema.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-muted)] gap-4 p-6 text-center">
        <Database size={48} className="opacity-20" />
        <p>No hay tablas en la base de datos.<br/>¡Crea una usando `CREATE TABLE`!</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {schema.map((entity, idx) => (
        <div key={idx} className="bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)] overflow-hidden">
          <div className="px-4 py-2 border-b border-[var(--color-border)] bg-[var(--color-dark-panel)] flex items-center gap-2">
            <Table size={16} className="text-[var(--color-primary)]" />
            <span className="font-bold text-sm tracking-wider">{entity.name}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-primary)]/20 text-[var(--color-primary)] ml-auto uppercase">
              {entity.type}
            </span>
          </div>
          <div className="p-0">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-[var(--color-border)]">
                {entity.columns.map((col, cIdx) => (
                  <tr key={cIdx} className="hover:bg-[var(--color-dark-panel)]/50 transition-colors">
                    <td className="px-4 py-1.5 font-mono text-xs">
                      <span className={col.pk ? "text-[var(--color-warning)] font-bold" : "text-[var(--color-text-main)]"}>
                        {col.name}
                      </span>
                    </td>
                    <td className="px-4 py-1.5 font-mono text-xs text-[var(--color-text-muted)] text-right">
                      {col.type} {col.pk && <span className="ml-1 text-[var(--color-warning)]">PK</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
