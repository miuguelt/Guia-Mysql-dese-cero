import { useEffect, useState } from 'react';
import { useDatabase } from '../hooks/useDatabase';
import { Database } from 'lucide-react';

interface SchemaViewerProps {
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ lastRun }: SchemaViewerProps) {
  const { execQuery } = useDatabase();
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  useEffect(() => {
    // Cuando lastRun cambia o al montar, obtener el esquema
    const fetchSchema = () => {
      try {
        const tablesRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
        if (!tablesRes || tablesRes.length === 0 || !tablesRes[0].values) {
          setSchemas([]);
          return;
        }

        const tables = tablesRes[0].values.map((row) => row[0] as string);
        const newSchemas: TableSchema[] = [];

        for (const table of tables) {
          const colRes = execQuery(`PRAGMA table_info("${table}");`);
          if (colRes && colRes.length > 0 && colRes[0].values) {
            const columns = colRes[0].values.map((row) => ({
              name: row[1] as string,
              type: row[2] as string
            }));
            newSchemas.push({ name: table, columns });
          }
        }

        setSchemas(newSchemas);
      } catch (err) {
        console.error("Error fetching schema:", err);
      }
    };

    fetchSchema();
  }, [execQuery, lastRun]);

  if (schemas.length === 0) {
    return (
      <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md p-4 mt-4 shadow-lg flex items-center justify-center text-[var(--color-text-muted)] text-sm">
        <Database size={16} className="mr-2" /> No hay tablas creadas.
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md mt-4 shadow-lg overflow-hidden">
      <div className="px-4 py-2 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)] flex items-center">
        <Database size={16} className="text-[var(--color-text-muted)] mr-2" />
        <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">Esquema Actual</span>
      </div>
      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {schemas.map((schema) => (
          <div key={schema.name} className="border border-[var(--color-border)] rounded bg-[var(--color-dark-bg)] overflow-hidden">
            <div className="bg-[var(--color-primary)]/20 px-3 py-1.5 font-bold text-[var(--color-primary)] text-sm border-b border-[var(--color-border)]">
              {schema.name}
            </div>
            <ul className="text-xs divide-y divide-[var(--color-border)]">
              {schema.columns.map((col, idx) => (
                <li key={idx} className="flex justify-between px-3 py-1.5 text-[var(--color-text-main)]">
                  <span>{col.name}</span>
                  <span className="text-[var(--color-text-muted)]">{col.type}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
