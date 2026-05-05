import { useState, useEffect } from 'react';
import { Database, Table } from 'lucide-react';
import { type QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string; pk: boolean }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    const { results } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");

    if (!results || results.length === 0) {
      setSchema([]);
      return;
    }

    const tables = results[0].values.map(row => String(row[0]));

    const newSchema: TableSchema[] = tables.map(tableName => {
      const { results: tableInfo } = execQuery(`PRAGMA table_info("${tableName}")`);
      const columns = tableInfo && tableInfo.length > 0 ? tableInfo[0].values.map(row => ({
        name: String(row[1]),
        type: String(row[2]),
        pk: Boolean(row[5])
      })) : [];

      return {
        name: tableName,
        columns
      };
    });

    setSchema(newSchema);
  }, [execQuery, lastRun]);

  if (schema.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-[var(--color-text-muted)] text-center border-2 border-dashed border-[var(--color-border)] rounded-lg">
        <Database size={48} className="mb-4 opacity-50" />
        <p>No hay tablas creadas aún.</p>
        <p className="text-sm mt-2">¡Ejecuta una consulta CREATE TABLE para empezar!</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-lg font-bold text-[var(--color-primary)] flex items-center gap-2">
        <Database size={20} />
        Esquema de Base de Datos
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {schema.map(table => (
          <div key={table.name} className="bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)] overflow-hidden shadow-sm">
            <div className="bg-[var(--color-dark-panel)] px-3 py-2 border-b border-[var(--color-border)] font-bold flex items-center gap-2">
              <Table size={16} className="text-[var(--color-primary)]" />
              {table.name}
            </div>
            <div className="p-0">
              <table className="w-full text-sm">
                <tbody>
                  {table.columns.map((col, idx) => (
                    <tr key={idx} className="border-b border-[var(--color-border)] last:border-0">
                      <td className="px-3 py-1.5 flex items-center gap-2">
                        <span className={`font-mono ${col.pk ? 'text-[var(--color-warning)] font-bold' : ''}`}>
                          {col.name}
                        </span>
                        {col.pk && <span className="text-[10px] bg-[var(--color-warning)]/20 text-[var(--color-warning)] px-1 rounded uppercase">PK</span>}
                      </td>
                      <td className="px-3 py-1.5 text-right text-[var(--color-text-muted)] text-xs font-mono">
                        {col.type}
                      </td>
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
