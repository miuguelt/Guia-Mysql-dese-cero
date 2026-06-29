import { useEffect, useState } from 'react';
import type { QueryResults } from '../types';
import { Database, Table } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null, error: string | null };
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { cid: number; name: string; type: string; notnull: number; dflt_value: any; pk: number }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    const fetchSchema = () => {
      const { results: tablesRes, error: tablesErr } = execQuery(`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';`);

      if (tablesErr || !tablesRes || tablesRes.length === 0) {
        setSchema([]);
        return;
      }

      const tableNames = tablesRes[0].values.map(row => String(row[0]));
      const fullSchema: TableSchema[] = [];

      for (const tName of tableNames) {
        const { results: colRes } = execQuery(`PRAGMA table_info("${tName}");`);
        if (colRes && colRes.length > 0) {
          const columns = colRes[0].values.map(row => ({
            cid: Number(row[0]),
            name: String(row[1]),
            type: String(row[2]),
            notnull: Number(row[3]),
            dflt_value: row[4],
            pk: Number(row[5])
          }));
          fullSchema.push({ name: tName, columns });
        } else {
          fullSchema.push({ name: tName, columns: [] });
        }
      }

      setSchema(fullSchema);
    };

    fetchSchema();
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg mt-6">
      <div className="flex items-center gap-2 mb-4">
        <Database className="text-[var(--color-primary)]" size={24} />
        <h3 className="text-xl font-bold text-[var(--color-text-main)]">Explorador de Esquema</h3>
      </div>

      {schema.length === 0 ? (
        <p className="text-[var(--color-text-muted)] text-sm italic">
          No hay tablas en la base de datos actual. Usa CREATE TABLE para empezar.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schema.map(table => (
            <div key={table.name} className="bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)] overflow-hidden">
              <div className="bg-[#2a2a2a] px-3 py-2 border-b border-[var(--color-border)] flex items-center gap-2">
                <Table size={16} className="text-[var(--color-text-muted)]" />
                <span className="font-bold text-sm text-[var(--color-text-main)]">{table.name}</span>
              </div>
              <ul className="p-2 space-y-1">
                {table.columns.map(col => (
                  <li key={col.cid} className="text-xs flex items-center justify-between px-1 rounded hover:bg-[#333] transition-colors">
                    <span className="text-[var(--color-text-main)]">
                      {col.name} {col.pk === 1 && <span className="text-yellow-500 ml-1" title="Primary Key">🔑</span>}
                    </span>
                    <span className="text-[var(--color-primary)] opacity-80 font-mono">{col.type}</span>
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
