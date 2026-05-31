import { AlertCircle } from 'lucide-react';
import type { QueryResults } from '../types';

interface ResultsTableProps {
  results: QueryResults[] | null;
  error: string | null;
}

export function ResultsTable({ results, error }: ResultsTableProps) {
  if (error) {
    return (
      <div className="p-4 bg-[var(--color-error)]/10 border border-[var(--color-error)] rounded-md text-[var(--color-error)] flex items-start gap-3">
        <AlertCircle size={20} className="shrink-0 mt-0.5" />
        <div className="text-sm font-mono break-all">{error}</div>
      </div>
    );
  }

  if (!results || results.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-[var(--color-text-muted)] text-sm">
        No hay resultados para mostrar. Ejecuta una consulta.
      </div>
    );
  }

  // We show the last result set by default, to support multi-query (like DDL + SELECT)
  const result = results[results.length - 1];

  if (!result || !result.columns) {
    return (
      <div className="flex items-center justify-center h-full text-[var(--color-text-muted)] text-sm">
        Consulta ejecutada exitosamente (sin datos devueltos).
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-[var(--color-border)]">
      <table className="w-full text-left text-sm">
        <thead className="bg-[var(--color-dark-bg)] text-[var(--color-text-muted)]">
          <tr>
            {result.columns.map((col, i) => (
              <th key={i} className="px-4 py-2 font-medium border-b border-[var(--color-border)]">{col}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-dark-panel)]">
          {result.values.map((row, rowIndex) => (
            <tr key={rowIndex} className="hover:bg-[var(--color-dark-bg)] transition-colors">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-4 py-2">
                  {cell !== null ? String(cell) : <span className="text-gray-500 italic">NULL</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
