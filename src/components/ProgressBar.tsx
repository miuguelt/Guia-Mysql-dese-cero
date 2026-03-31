import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';

export function ProgressBar() {
  const { completedLessons, xp } = useStore();
  const totalLessons = lessons.length;
  const completedCount = completedLessons.length;
  const percentage = totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-end text-sm">
        <span className="font-semibold text-[var(--color-text-main)]">Progreso Total</span>
        <span className="text-[var(--color-primary)] font-bold">{percentage}%</span>
      </div>
      <div className="h-3 w-full bg-[var(--color-dark-bg)] rounded-full overflow-hidden border border-[var(--color-border)]">
        <div
          className="h-full bg-gradient-to-r from-[var(--color-primary)] to-blue-400 transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="text-xs text-[var(--color-text-muted)] flex justify-between mt-1">
        <span>{completedCount} / {totalLessons} Retos</span>
        <span className="text-yellow-500 font-bold">{xp} XP</span>
      </div>
    </div>
  );
}
