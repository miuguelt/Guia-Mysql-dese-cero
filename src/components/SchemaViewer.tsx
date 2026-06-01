import { useEffect, useState } from 'react';
import type { QueryResults } from '../types';
import { Table, LayoutList } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: string[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  useEffect(() => {
    // We only re-fetch the schema when lastRun changes (meaning a query was executed)
    const tablesResult = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

    if (tablesResult && tablesResult.length > 0) {
      const tableNames = tablesResult[0].values.map(row => row[0] as string);
      const newSchemas: TableSchema[] = [];

      for (const tableName of tableNames) {
        const columnsResult = execQuery(`PRAGMA table_info("${tableName}");`);
        if (columnsResult && columnsResult.length > 0) {
          // PRAGMA table_info returns columns: cid, name, type, notnull, dflt_value, pk
          // The name is the second column (index 1)
          const columns = columnsResult[0].values.map(row => row[1] as string);
          newSchemas.push({ name: tableName, columns });
        }
      }
      setSchemas(newSchemas);
    } else {
      setSchemas([]);
    }
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg flex-1 overflow-y-auto">
      <div className="mb-6 flex items-center gap-2">
        <LayoutList className="text-[var(--color-primary)]" />
        <h3 className="text-xl font-bold text-[var(--color-primary)]">Esquema de la Base de Datos</h3>
      </div>

      {schemas.length === 0 ? (
        <div className="text-[var(--color-text-muted)] italic p-4 text-center border border-dashed border-[var(--color-border)] rounded-md">
          No hay tablas creadas en la base de datos.<br />
          Ejecuta una consulta CREATE TABLE para empezar.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {schemas.map((schema, idx) => (
            <div key={idx} className="border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-bg)] px-4 py-2 border-b border-[var(--color-border)] flex items-center gap-2 font-semibold text-sm">
                <Table size={16} className="text-[var(--color-text-muted)]" />
                {schema.name}
              </div>
              <div className="bg-[var(--color-dark-panel)] px-4 py-3">
                <ul className="flex flex-col gap-1">
                  {schema.columns.map((col, cIdx) => (
                    <li key={cIdx} className="text-sm font-mono text-[var(--color-text-main)] flex items-center before:content-['•'] before:mr-2 before:text-[var(--color-primary)]">
                      {col}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
