import type { QueryResults, SqlValue } from '../types';

interface ResultsTableProps {
  results: QueryResults[] | null;
  error: string | null;
}

export function ResultsTable({ results, error }: ResultsTableProps) {
  if (error) {
    return (
      <div className="p-4 bg-[var(--color-error)]/10 text-[var(--color-error)] border border-[var(--color-error)]/20 rounded-md">
        <h4 className="font-bold mb-1">Error de Ejecución</h4>
        <p className="font-mono text-sm whitespace-pre-wrap">{error}</p>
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

  // Si hay más de un resultado (múltiples sentencias), mostramos el último (o podemos iterar)
  // Para simplificar, mostraremos el primero que tenga columnas.
  const res = results[results.length - 1];

  if (!res.columns || res.columns.length === 0) {
     return (
      <div className="flex h-full items-center justify-center text-[var(--color-text-muted)] italic text-sm">
        Consulta ejecutada con éxito (sin resultados).
      </div>
    );
  }

  return (
    <div className="overflow-x-auto w-full border border-[var(--color-border)] rounded-md">
      <table className="w-full text-sm text-left whitespace-nowrap">
        <thead className="text-xs uppercase bg-[var(--color-dark-panel)] border-b border-[var(--color-border)]">
          <tr>
            {res.columns.map((col, i) => (
              <th key={i} className="px-4 py-3 font-semibold text-[var(--color-text-muted)]">{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {res.values.map((row: SqlValue[], rowIndex) => (
            <tr key={rowIndex} className="border-b border-[var(--color-border)] hover:bg-[var(--color-dark-panel)]/50 transition-colors">
              {row.map((cell: SqlValue, cellIndex) => (
                <td key={cellIndex} className="px-4 py-2 text-[var(--color-text-main)]">
                  {cell === null ? (
                    <span className="text-[var(--color-text-muted)] italic">NULL</span>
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
