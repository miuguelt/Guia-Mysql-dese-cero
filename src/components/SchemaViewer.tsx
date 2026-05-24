import { useState, useEffect } from 'react';
import { Database } from 'lucide-react';
import type { QueryResults } from '../types';

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  useEffect(() => {
    // Buscar todas las tablas
    const { results } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    if (results && results.length > 0 && results[0].values) {
      const tableNames = results[0].values.map(row => String(row[0]));
      const newSchemas: TableSchema[] = [];

      for (const tName of tableNames) {
        const info = execQuery(`PRAGMA table_info("${tName}");`);
        if (info.results && info.results.length > 0 && info.results[0].values) {
          const cols = info.results[0].values.map(colRow => ({
            name: String(colRow[1]),
            type: String(colRow[2])
          }));
          newSchemas.push({ name: tName, columns: cols });
        } else {
          newSchemas.push({ name: tName, columns: [] });
        }
      }
      setSchemas(newSchemas);
    } else {
      setSchemas([]);
    }
  }, [execQuery, lastRun]);

  return (
    <div className="bg-[var(--color-dark-panel)] p-4 rounded-lg border border-[var(--color-border)] shadow-lg mt-6">
      <div className="flex items-center gap-2 mb-4">
        <Database size={20} className="text-[var(--color-primary)]" />
        <h3 className="text-lg font-bold text-[var(--color-text-main)]">Esquema Actual de Base de Datos</h3>
      </div>

      {schemas.length === 0 ? (
        <p className="text-[var(--color-text-muted)] text-sm italic">
          No hay tablas creadas actualmente. Usa CREATE TABLE para empezar.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schemas.map((schema, idx) => (
            <div key={idx} className="bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)] overflow-hidden">
              <div className="bg-[var(--color-primary)]/10 px-3 py-2 border-b border-[var(--color-border)]">
                <span className="font-bold text-[var(--color-primary)] text-sm">{schema.name}</span>
              </div>
              <div className="p-2">
                {schema.columns.length > 0 ? (
                  <table className="w-full text-left text-xs">
                    <tbody>
                      {schema.columns.map((col, cIdx) => (
                        <tr key={cIdx} className="border-b border-[var(--color-border)]/50 last:border-0">
                          <td className="py-1 px-2 font-mono text-[var(--color-text-main)]">{col.name}</td>
                          <td className="py-1 px-2 font-mono text-[var(--color-text-muted)] text-right">{col.type}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-xs text-[var(--color-text-muted)] p-2">Sin columnas</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
