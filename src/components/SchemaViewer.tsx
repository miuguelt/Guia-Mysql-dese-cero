import { useState, useEffect } from 'react';
import { type QueryResults } from '../types';
import { Database } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ColumnInfo {
  cid: number;
  name: string;
  type: string;
  notnull: number;
  dflt_value: any;
  pk: number;
}

interface TableSchema {
  name: string;
  columns: ColumnInfo[];
}

interface SchemaViewerProps {
  execQuery: (query: string) => { results: QueryResults[] | null; error: string | null };
  lastRun: number;
}

export function SchemaViewer({ execQuery, lastRun }: SchemaViewerProps) {
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  useEffect(() => {
    // Obtain table names
    const { results } = execQuery("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");

    if (results && results.length > 0 && results[0].values.length > 0) {
      const tableNames = results[0].values.map(row => row[0] as string);

      const newSchemas: TableSchema[] = tableNames.map(name => {
        const { results: colResults } = execQuery(`PRAGMA table_info("${name}");`);
        let columns: ColumnInfo[] = [];
        if (colResults && colResults.length > 0) {
           columns = colResults[0].values.map(col => ({
             cid: col[0] as number,
             name: col[1] as string,
             type: col[2] as string,
             notnull: col[3] as number,
             dflt_value: col[4],
             pk: col[5] as number
           }));
        }
        return { name, columns };
      });
      setSchemas(newSchemas);
    } else {
      setSchemas([]);
    }
  }, [execQuery, lastRun]);

  if (schemas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-muted)] bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg">
        <Database size={48} className="mb-4 opacity-20" />
        <p className="text-center">La base de datos está vacía.<br/>¡Crea una tabla para empezar!</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 overflow-y-auto pr-2 pb-4">
      <AnimatePresence>
        {schemas.map((schema) => (
          <motion.div
            key={schema.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
            className="bg-[var(--color-dark-panel)] rounded-lg border border-[var(--color-border)] shadow-md overflow-hidden"
          >
            <div className="px-4 py-2 bg-[var(--color-dark-bg)] border-b border-[var(--color-border)] flex items-center gap-2">
              <Database size={16} className="text-[var(--color-primary)]" />
              <h4 className="font-bold text-sm tracking-wide">{schema.name}</h4>
            </div>
            <div className="p-0">
              <table className="w-full text-sm">
                <thead className="bg-[#1e2330]">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium text-[var(--color-text-muted)] w-1/2">Columna</th>
                    <th className="px-4 py-2 text-left font-medium text-[var(--color-text-muted)] w-1/2">Tipo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {schema.columns.map(col => (
                    <tr key={col.name} className="hover:bg-[var(--color-dark-bg)] transition-colors">
                      <td className="px-4 py-2 font-mono text-xs flex items-center gap-2">
                        {col.name}
                        {col.pk === 1 && (
                          <span className="inline-block px-1.5 py-0.5 rounded text-[0.6rem] bg-yellow-500/20 text-yellow-500 font-bold tracking-wider">
                            PK
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2 font-mono text-xs text-[var(--color-primary)]">{col.type || 'UNKNOWN'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
