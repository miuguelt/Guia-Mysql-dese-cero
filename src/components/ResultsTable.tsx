import { type QueryResults, type SqlValue } from '../types';

interface ResultsTableProps {
  results: QueryResults[] | null;
  error: string | null;
}

export function ResultsTable({ results, error }: ResultsTableProps) {
  if (error) {
    return (
      <div className="text-[var(--color-error)] bg-[var(--color-error)]/10 border border-[var(--color-error)]/20 p-4 rounded-md font-mono text-sm whitespace-pre-wrap">
        {error}
      </div>
    );
  }

  if (!results || results.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-[var(--color-text-muted)] italic text-sm">
        No hay resultados para mostrar. Ejecuta una consulta.
      </div>
    );
  }

  // Si hay varios resultados (múltiples consultas), mostramos el último
  const lastResult = results[results.length - 1];

  if (!lastResult || !lastResult.columns || lastResult.columns.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-[var(--color-text-muted)] italic text-sm">
        La consulta se ejecutó correctamente pero no devolvió datos.
      </div>
    );
  }

  return (
    <div className="w-full overflow-auto rounded-md border border-[var(--color-border)] shadow-sm">
      <table className="w-full text-sm text-left border-collapse">
        <thead className="text-xs text-[var(--color-text-muted)] uppercase bg-[var(--color-dark-panel)] sticky top-0 shadow-sm">
          <tr>
            {lastResult.columns.map((col, idx) => (
              <th key={idx} className="px-4 py-3 border-b border-r border-[var(--color-border)] whitespace-nowrap">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lastResult.values.map((row: SqlValue[], rowIdx) => (
            <tr
              key={rowIdx}
              className="bg-[var(--color-dark-bg)] border-b border-[var(--color-border)] hover:bg-[var(--color-dark-panel)]/50 transition-colors"
            >
              {row.map((cell: SqlValue, cellIdx) => (
                <td key={cellIdx} className="px-4 py-2 border-r border-[var(--color-border)] whitespace-nowrap text-[var(--color-text-main)]">
                  {cell === null ? (
                    <span className="text-gray-500 italic">NULL</span>
                  ) : (
                    String(cell)
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
