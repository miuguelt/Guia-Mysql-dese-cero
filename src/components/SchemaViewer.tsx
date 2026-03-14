import { Database } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
}

export function SchemaViewer({ execQuery }: SchemaViewerProps) {
  const getTablesQuery = "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';";
  const tablesResult = execQuery(getTablesQuery);

  if (!tablesResult || tablesResult.length === 0 || tablesResult[0].values.length === 0) {
    return (
      <div className="p-4 bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-lg shadow-md">
        <h3 className="text-lg font-bold text-[var(--color-primary)] mb-2 flex items-center gap-2">
          <Database size={20} />
          Esquema de la Base de Datos
        </h3>
        <p className="text-[var(--color-text-muted)] text-sm">No hay tablas en la base de datos.</p>
      </div>
    );
  }

  const tables = tablesResult[0].values.map(v => String(v[0]));

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg h-full overflow-y-auto">
      <h3 className="text-xl font-bold mb-6 text-[var(--color-primary)] flex items-center gap-2">
        <Database size={24} />
        Esquema de la Base de Datos
      </h3>
      <div className="flex flex-col gap-6">
        {tables.map(table => {
          const columnsResult = execQuery(`PRAGMA table_info('${table}');`);
          const columns = columnsResult && columnsResult.length > 0 ? columnsResult[0].values : [];

          return (
            <div key={table} className="border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-bg)] px-4 py-2 font-mono font-bold text-sm text-[var(--color-text-main)] border-b border-[var(--color-border)]">
                {table}
              </div>
              <table className="w-full text-left text-sm">
                <thead className="bg-[var(--color-dark-panel)] text-[var(--color-text-muted)] border-b border-[var(--color-border)]">
                  <tr>
                    <th className="px-4 py-2 font-medium">Columna</th>
                    <th className="px-4 py-2 font-medium">Tipo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-dark-bg)]/50">
                  {columns.map((col: any[], i: number) => (
                    <tr key={i}>
                      <td className="px-4 py-2 font-mono text-[var(--color-primary)]">{String(col[1])}</td>
                      <td className="px-4 py-2 text-[var(--color-text-muted)] text-xs">{String(col[2])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    </div>
  );
}
