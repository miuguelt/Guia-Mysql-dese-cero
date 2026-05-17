import { useState, useEffect } from 'react';
import { Database, TableProperties } from 'lucide-react';
import { type QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    if (!lastRun) return;

    // Get all tables
    const tableResObj = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    if (!tableResObj.results || tableResObj.results.length === 0) {
      setSchema([]);
      return;
    }

    const tables = tableResObj.results[0].values.map(row => row[0] as string);

    // Get columns for each table
    const fullSchema = tables.map(tableName => {
      const colResObj = execQuery(`PRAGMA table_info("${tableName}");`);
      let columns: { name: string; type: string }[] = [];
      if (colResObj.results && colResObj.results.length > 0) {
        columns = colResObj.results[0].values.map(row => ({
          name: row[1] as string,
          type: row[2] as string
        }));
      }
      return { name: tableName, columns };
    });

    setSchema(fullSchema);
  }, [execQuery, lastRun]);

  if (schema.length === 0) {
    return (
      <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md p-4 mt-4 shadow-lg flex flex-col items-center justify-center text-[var(--color-text-muted)] py-8">
        <Database size={32} className="mb-2 opacity-50" />
        <p>No hay tablas en la base de datos.</p>
        <p className="text-sm mt-1">Crea tablas usando CREATE TABLE.</p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg flex flex-col flex-none h-[250px] overflow-hidden mt-4">
      <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)] flex items-center gap-2">
        <Database size={16} className="text-[var(--color-primary)]" />
        <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">
          Esquema de la Base de Datos
        </span>
      </div>

      <div className="flex-1 overflow-auto p-4 flex flex-col gap-4">
        {schema.map((table) => (
          <div key={table.name} className="border border-[var(--color-border)] rounded-md overflow-hidden bg-[var(--color-dark-bg)]">
            <div className="px-3 py-2 bg-[var(--color-dark-panel)] border-b border-[var(--color-border)] font-mono font-bold text-[var(--color-primary)] flex items-center gap-2">
              <TableProperties size={14} />
              {table.name}
            </div>
            <div className="p-2">
              <table className="w-full text-left text-xs font-mono">
                <tbody>
                  {table.columns.map((col, idx) => (
                    <tr key={col.name} className={idx !== table.columns.length - 1 ? "border-b border-[var(--color-border)]/50" : ""}>
                      <td className="py-1 px-2 text-[var(--color-text-main)]">{col.name}</td>
                      <td className="py-1 px-2 text-[var(--color-text-muted)]">{col.type}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
