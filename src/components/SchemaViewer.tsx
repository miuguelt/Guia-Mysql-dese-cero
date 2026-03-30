import { useState, useEffect } from 'react';
import { Database } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: any[] | null; error: string | null };
  lastRun: number;
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<{ [tableName: string]: string[] }>({});

  useEffect(() => {
    // Cuando el lastRun cambie (es decir, cuando se ejecute una query), actualizamos el esquema
    const fetchSchema = () => {
      const { results: tablesResult, error } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

      if (error || !tablesResult || tablesResult.length === 0) {
        setSchema({});
        return;
      }

      const newSchema: { [tableName: string]: string[] } = {};
      const tableNames = tablesResult[0].values.map((v: any[]) => v[0]);

      tableNames.forEach((tableName: string) => {
        const { results: columnsResult } = execQuery(`PRAGMA table_info("${tableName}");`);
        if (columnsResult && columnsResult.length > 0) {
          // PRAGMA table_info devuelve: cid, name, type, notnull, dflt_value, pk
          newSchema[tableName] = columnsResult[0].values.map((v: any[]) => `${v[1]} (${v[2]})`);
        } else {
          newSchema[tableName] = [];
        }
      });

      setSchema(newSchema);
    };

    fetchSchema();
  }, [execQuery, lastRun]);

  const tables = Object.keys(schema);

  if (tables.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-muted)] text-sm gap-2">
        <Database size={32} className="opacity-50" />
        <p>No hay tablas en la base de datos.</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pr-2">
      <div className="flex flex-col gap-4">
        {tables.map(tableName => (
          <div key={tableName} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md overflow-hidden">
            <div className="px-3 py-2 bg-[var(--color-dark-panel)] border-b border-[var(--color-border)] font-bold text-sm text-[var(--color-primary)] flex items-center gap-2">
              <Database size={16} />
              {tableName}
            </div>
            <div className="p-3">
              <ul className="flex flex-col gap-1">
                {schema[tableName].map((col, idx) => (
                  <li key={idx} className="text-sm font-mono flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-border)] inline-block"></span>
                    {col}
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
