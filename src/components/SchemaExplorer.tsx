import { useState, useEffect } from 'react';
import { useDatabase } from '../hooks/useDatabase';
import { Database, Table } from 'lucide-react';

interface SchemaExplorerProps {
  dbRefreshKey: number; // A key to trigger refresh when db changes (like new seed loaded)
}

export function SchemaExplorer({ dbRefreshKey }: SchemaExplorerProps) {
  const { execQuery, isReady } = useDatabase();
  const [schema, setSchema] = useState<{ table: string, columns: { name: string, type: string, pk: boolean }[] }[]>([]);

  useEffect(() => {
    if (!isReady) return;

    // Fetch table names
    const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    if (!tablesRes || tablesRes.length === 0) {
      setSchema([]);
      return;
    }

    const tableNames = tablesRes[0].values.map((v: any) => v[0] as string);

    // Fetch columns for each table
    const fullSchema = tableNames.map(tableName => {
      const colRes = execQuery(`PRAGMA table_info(${tableName});`);
      if (!colRes || colRes.length === 0) return { table: tableName, columns: [] };

      // table_info columns: cid, name, type, notnull, dflt_value, pk
      const columns = colRes[0].values.map((row: any) => ({
        name: row[1] as string,
        type: row[2] as string,
        pk: row[5] === 1
      }));

      return { table: tableName, columns };
    });

    setSchema(fullSchema);
  }, [isReady, execQuery, dbRefreshKey]);

  if (!isReady) return <div className="p-4 text-center text-gray-500">Cargando base de datos...</div>;

  if (schema.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-[var(--color-text-muted)] bg-[var(--color-dark-panel)] rounded-lg border border-[var(--color-border)]">
        <Database size={48} className="mb-4 opacity-50" />
        <p>No hay tablas en la base de datos actual.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {schema.map(({ table, columns }) => (
        <div key={table} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md shadow-sm overflow-hidden">
          <div className="bg-[var(--color-dark-panel)] px-4 py-2 border-b border-[var(--color-border)] flex items-center gap-2 font-semibold text-[var(--color-primary)]">
            <Table size={18} /> {table}
          </div>
          <div className="p-0">
            <table className="w-full text-sm text-left text-[var(--color-text-main)]">
              <tbody>
                {columns.map((col, idx) => (
                  <tr key={idx} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-dark-panel)]/50 transition-colors">
                    <td className="px-4 py-2 flex items-center gap-2">
                      {col.pk && <span title="Primary Key" className="text-yellow-500 font-bold text-xs">PK</span>}
                      <span className={col.pk ? 'font-bold' : ''}>{col.name}</span>
                    </td>
                    <td className="px-4 py-2 text-[var(--color-text-muted)] text-right font-mono text-xs">{col.type}</td>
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
