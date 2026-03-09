import { useEffect, useState } from 'react';
import { useDatabase } from '../hooks/useDatabase';
import { Database } from 'lucide-react';

interface ColumnInfo {
  cid: number;
  name: string;
  type: string;
  notnull: number;
  dflt_value: any;
  pk: number;
}

interface TableInfo {
  name: string;
  columns: ColumnInfo[];
}

export function SchemaViewer() {
  const { isReady, execQuery } = useDatabase();
  const [tables, setTables] = useState<TableInfo[]>([]);

  useEffect(() => {
    if (isReady) {
      loadSchema();
    }
  }, [isReady]);

  const loadSchema = () => {
    const res = execQuery("SELECT name FROM sqlite_master WHERE type='table';");
    if (res && res.length > 0) {
      const tableNames = res[0].values.map(v => v[0] as string);
      const newTables: TableInfo[] = [];

      for (const tName of tableNames) {
        const tInfo = execQuery(`PRAGMA table_info(${tName});`);
        if (tInfo && tInfo.length > 0) {
          const cols: ColumnInfo[] = tInfo[0].values.map(v => ({
            cid: v[0],
            name: v[1],
            type: v[2],
            notnull: v[3],
            dflt_value: v[4],
            pk: v[5]
          }));
          newTables.push({ name: tName, columns: cols });
        }
      }
      setTables(newTables);
    } else {
      setTables([]);
    }
  };

  return (
    <div className="bg-[var(--color-dark-panel)] p-6 rounded-lg border border-[var(--color-border)] shadow-lg h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-[var(--color-primary)] flex items-center gap-2">
          <Database size={24} />
          Esquema de la Base de Datos
        </h3>
        <button
          onClick={loadSchema}
          className="text-xs bg-[var(--color-dark-bg)] border border-[var(--color-border)] px-3 py-1 rounded hover:bg-[var(--color-border)] transition-colors"
        >
          Actualizar
        </button>
      </div>

      {tables.length === 0 ? (
        <p className="text-[var(--color-text-muted)] italic text-center mt-10">
          No hay tablas creadas aún. ¡Crea una usando código SQL!
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {tables.map(table => (
            <div key={table.name} className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md overflow-hidden shadow-sm">
              <div className="bg-[var(--color-primary)]/10 px-4 py-2 border-b border-[var(--color-border)]">
                <span className="font-bold font-mono text-sm text-[var(--color-text-main)]">{table.name}</span>
              </div>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)]/50 text-[var(--color-text-muted)] bg-black/20">
                    <th className="px-4 py-1 font-medium">Columna</th>
                    <th className="px-4 py-1 font-medium">Tipo</th>
                    <th className="px-4 py-1 font-medium text-center">PK</th>
                  </tr>
                </thead>
                <tbody>
                  {table.columns.map(col => (
                    <tr key={col.name} className="border-b border-[var(--color-border)]/30 last:border-0 hover:bg-white/5">
                      <td className="px-4 py-1.5 font-mono text-xs">{col.name}</td>
                      <td className="px-4 py-1.5 font-mono text-xs text-blue-300">{col.type}</td>
                      <td className="px-4 py-1.5 text-center text-yellow-500">
                        {col.pk === 1 ? '🔑' : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
