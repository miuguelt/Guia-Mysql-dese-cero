import { motion } from 'framer-motion';

export interface ERTable {
  name: string;
  columns: { name: string; type: string; isPrimary?: boolean; isForeign?: boolean }[];
}

interface ERDiagramProps {
  tables: ERTable[];
}

export function ERDiagram({ tables }: ERDiagramProps) {
  if (!tables || tables.length === 0) return null;

  return (
    <div className="mt-4 p-4 bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)] shadow-inner overflow-x-auto">
      <h4 className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-widest mb-4 flex items-center gap-2">
        Esquema de la Base de Datos
      </h4>
      <div className="flex gap-6 min-w-max items-start">
        {tables.map((table, i) => (
          <motion.div
            key={table.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex flex-col bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-md overflow-hidden min-w-[150px] shadow-sm"
          >
            <div className="bg-[var(--color-primary)]/20 px-3 py-1.5 border-b border-[var(--color-border)]">
              <span className="text-sm font-bold text-[var(--color-primary)] tracking-wide">{table.name}</span>
            </div>
            <div className="p-2 flex flex-col gap-1">
              {table.columns.map(col => (
                <div key={col.name} className="flex justify-between items-center text-xs px-1">
                  <span className="flex items-center gap-1 font-mono">
                    {col.isPrimary && <span className="text-yellow-500" title="Primary Key">🔑</span>}
                    {col.isForeign && <span className="text-blue-400" title="Foreign Key">🔗</span>}
                    <span className={col.isPrimary ? "font-bold text-[var(--color-text-main)]" : "text-gray-300"}>
                      {col.name}
                    </span>
                  </span>
                  <span className="text-gray-500 ml-3">{col.type}</span>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
