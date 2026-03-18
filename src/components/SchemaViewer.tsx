import { useEffect, useState } from 'react';
import { useDatabase } from '../hooks/useDatabase';
import { Database } from 'lucide-react';

interface ColumnInfo {
  name: string;
  type: string;
}

interface TableInfo {
  name: string;
  columns: ColumnInfo[];
}

export function SchemaViewer() {
  const { isReady, execQuery } = useDatabase();
  const [schema, setSchema] = useState<TableInfo[]>([]);

  useEffect(() => {
    if (!isReady) return;

    // Fetch all tables
    const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    if (res.results && res.results.length > 0) {
      const tableNames = res.results[0].values.map(row => row[0]);
      const newSchema: TableInfo[] = [];

      for (const tName of tableNames) {
        // For each table, fetch columns
        const colRes = execQuery(`PRAGMA table_info("${tName}");`);
        if (colRes.results && colRes.results.length > 0) {
          const columns = colRes.results[0].values.map(row => ({
            name: row[1], // name is 2nd column
            type: row[2]  // type is 3rd column
          }));
          newSchema.push({ name: tName, columns });
        } else {
           newSchema.push({ name: tName, columns: [] });
        }
      }
      setSchema(newSchema);
    } else {
      setSchema([]);
    }
  }, [isReady, execQuery]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg h-full overflow-y-auto">
      <div className="flex items-center gap-3 mb-6 border-b border-[var(--color-border)] pb-4">
        <Database className="text-[var(--color-primary)]" size={24} />
        <h3 className="text-xl font-bold text-[var(--color-text-main)]">Explorador de Esquema</h3>
      </div>

      {schema.length === 0 ? (
        <p className="text-[var(--color-text-muted)] text-center py-8">
          La base de datos está vacía. Crea algunas tablas para empezar.
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          {schema.map(table => (
            <div key={table.name} className="bg-[var(--color-dark-bg)] rounded-md overflow-hidden border border-[var(--color-border)]">
              <div className="px-4 py-2 bg-[var(--color-primary)]/10 border-b border-[var(--color-border)]">
                <h4 className="font-semibold text-[var(--color-primary)] text-sm tracking-wide uppercase">{table.name}</h4>
              </div>
              <ul className="divide-y divide-[var(--color-border)]/50">
                {table.columns.map(col => (
                  <li key={col.name} className="px-4 py-2 flex justify-between items-center text-sm hover:bg-[var(--color-dark-panel)]/50 transition-colors">
                    <span className="font-mono text-[var(--color-text-main)]">{col.name}</span>
                    <span className="text-[var(--color-text-muted)] text-xs bg-[var(--color-border)] px-2 py-0.5 rounded">{col.type}</span>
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
