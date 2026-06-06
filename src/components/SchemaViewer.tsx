import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';
import { Database, Table } from 'lucide-react';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
  lastRun: number;
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<{ table: string; columns: { cid: number; name: string; type: string; notnull: number; dflt_value: any; pk: number }[] }[]>([]);

  useEffect(() => {
    // Get all tables
    const res = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

    if (!res.results || res.results.length === 0) {
      setSchema([]);
      return;
    }

    const tables = res.results[0].values.map((row) => String(row[0]));
    const newSchema = [];

    for (const table of tables) {
      const colRes = execQuery(`PRAGMA table_info("${table}");`);
      if (colRes.results && colRes.results.length > 0) {
        const columns = colRes.results[0].values.map((row) => ({
          cid: Number(row[0]),
          name: String(row[1]),
          type: String(row[2]),
          notnull: Number(row[3]),
          dflt_value: row[4],
          pk: Number(row[5])
        }));
        newSchema.push({ table, columns });
      } else {
        newSchema.push({ table, columns: [] });
      }
    }

    setSchema(newSchema);
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md shadow-lg overflow-hidden flex flex-col h-full">
      <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)] flex items-center gap-2">
        <Database size={18} className="text-[var(--color-primary)]" />
        <span className="text-sm font-bold text-[var(--color-text-muted)] tracking-wider uppercase">Esquema de la Base de Datos</span>
      </div>

      <div className="flex-1 overflow-auto p-4 flex flex-col gap-4">
        {schema.length === 0 ? (
          <div className="text-center text-[var(--color-text-muted)] text-sm py-8">
            No hay tablas en la base de datos.
            <br />
            ¡Prueba a crear una con CREATE TABLE!
          </div>
        ) : (
          schema.map((tableInfo) => (
            <div key={tableInfo.table} className="border border-[var(--color-border)] rounded-md overflow-hidden">
              <div className="bg-[var(--color-dark-bg)] px-3 py-2 flex items-center gap-2 border-b border-[var(--color-border)]">
                <Table size={16} className="text-[var(--color-text-main)]" />
                <span className="font-semibold text-sm">{tableInfo.table}</span>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-[#1e1e1e] text-[var(--color-text-muted)]">
                  <tr>
                    <th className="px-3 py-1.5 font-medium">Columna</th>
                    <th className="px-3 py-1.5 font-medium">Tipo</th>
                    <th className="px-3 py-1.5 font-medium">PK</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {tableInfo.columns.map((col) => (
                    <tr key={col.name} className="hover:bg-[var(--color-dark-bg)] transition-colors">
                      <td className="px-3 py-1.5 font-mono text-[var(--color-text-main)]">{col.name}</td>
                      <td className="px-3 py-1.5 font-mono text-[var(--color-primary)] opacity-80">{col.type}</td>
                      <td className="px-3 py-1.5">
                        {col.pk === 1 ? <span className="text-[var(--color-success)] font-bold text-[10px] bg-[var(--color-success)]/10 px-1.5 py-0.5 rounded">PK</span> : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
