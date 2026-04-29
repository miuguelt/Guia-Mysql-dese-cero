import { useState, useEffect } from 'react';
import type { QueryResults } from '../types';
import { Database, TableProperties } from 'lucide-react';
import { motion } from 'framer-motion';

interface SchemaViewerProps {
  execQuery: (query: string) => QueryResults[] | null;
  lastRun: number;
}

interface TableSchema {
  name: string;
  columns: {
    cid: number;
    name: string;
    type: string;
    notnull: number;
    dflt_value: any;
    pk: number;
  }[];
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schema, setSchema] = useState<TableSchema[]>([]);

  useEffect(() => {
    // 1. Get all user tables
    const tableRes = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

    if (!tableRes || tableRes.length === 0) {
      setSchema([]);
      return;
    }

    const tables = tableRes[0].values.map(row => row[0] as string);

    // 2. Get info for each table
    const fullSchema: TableSchema[] = tables.map(tableName => {
      const infoRes = execQuery(`PRAGMA table_info("${tableName}");`);

      let columns: any[] = [];
      if (infoRes && infoRes.length > 0) {
        // PRAGMA table_info returns: cid, name, type, notnull, dflt_value, pk
        columns = infoRes[0].values.map(row => ({
          cid: row[0],
          name: row[1],
          type: row[2],
          notnull: row[3],
          dflt_value: row[4],
          pk: row[5]
        }));
      }

      return {
        name: tableName,
        columns
      };
    });

    setSchema(fullSchema);
  }, [execQuery, lastRun]);

  if (schema.length === 0) {
    return (
      <div className="bg-[var(--color-dark-panel)] p-4 rounded-md border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-muted)] text-sm h-full">
        <Database size={16} className="mr-2" />
        No hay tablas en la base de datos actual.
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-dark-panel)] p-4 rounded-md border border-[var(--color-border)] shadow-inner h-full overflow-y-auto">
      <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-4 flex items-center">
        <TableProperties size={16} className="mr-2" />
        Esquema de la Base de Datos
      </h3>

      <div className="flex flex-col gap-4">
        {schema.map((table) => (
          <motion.div
            key={table.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="border border-[var(--color-border)] rounded-md overflow-hidden"
          >
            <div className="bg-[var(--color-primary)]/10 px-3 py-2 border-b border-[var(--color-border)] font-mono text-sm font-semibold text-[var(--color-primary)]">
              {table.name}
            </div>
            <div className="bg-[var(--color-dark-bg)]">
              <table className="w-full text-xs text-left">
                <tbody>
                  {table.columns.map((col) => (
                    <tr key={col.name} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-dark-panel)] transition-colors">
                      <td className="px-3 py-1.5 font-mono">
                        {col.name}
                        {col.pk === 1 && <span className="ml-2 text-[var(--color-warning)]" title="Primary Key">🔑</span>}
                      </td>
                      <td className="px-3 py-1.5 text-[var(--color-text-muted)] font-mono">{col.type}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
