import { useMemo } from 'react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  triggerRefresh: number;
}

export function SchemaViewer({ execQuery, triggerRefresh }: SchemaViewerProps) {
  const schema = useMemo(() => {
    // We intentionally evaluate triggerRefresh to force re-evaluation
    if (triggerRefresh < 0) return [];

    const tablesResult = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    if (!tablesResult || tablesResult.length === 0) return [];

    const tableNames = tablesResult[0].values.map(v => v[0] as string);

    return tableNames.map(tableName => {
      const infoResult = execQuery(`PRAGMA table_info('${tableName}');`);
      const columns = infoResult && infoResult.length > 0
        ? infoResult[0].values.map(v => ({ name: v[1] as string, type: v[2] as string }))
        : [];
      return { tableName, columns };
    });
  }, [execQuery, triggerRefresh]);

  if (schema.length === 0) {
    return (
      <div className="p-4 text-center text-[var(--color-text-muted)] italic">
        La base de datos está vacía. Ejecuta CREATE TABLE para empezar.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <h3 className="text-lg font-bold text-[var(--color-primary)]">Esquema de la Base de Datos</h3>
      <div className="grid gap-4">
        {schema.map(({ tableName, columns }) => (
          <div key={tableName} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md overflow-hidden">
            <div className="px-4 py-2 bg-[var(--color-dark-panel)] border-b border-[var(--color-border)] font-semibold font-mono text-sm">
              {tableName}
            </div>
            <div className="p-3">
              <ul className="flex flex-col gap-1">
                {columns.map((col, idx) => (
                  <li key={idx} className="flex items-center gap-2 font-mono text-sm">
                    <span className="text-[var(--color-text-main)]">{col.name}</span>
                    <span className="text-[var(--color-text-muted)] text-xs">{col.type}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
