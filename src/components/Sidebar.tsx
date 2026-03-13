import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, PlaySquare } from 'lucide-react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons, xp, isExplorerMode, setExplorerMode } = useStore();

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

  const totalLessons = lessons.length;
  const progressPercent = Math.round((completedLessons.length / totalLessons) * 100);

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-2">SQL Master</h1>
        <div className="bg-[var(--color-dark-bg)] p-3 rounded-md border border-[var(--color-border)]">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-[var(--color-text-muted)] font-medium uppercase tracking-wider">Progreso</span>
            <span className="text-xs font-bold text-[var(--color-primary)]">{progressPercent}%</span>
          </div>
          <div className="w-full bg-[var(--color-dark-panel)] rounded-full h-2 mb-3">
            <div className="bg-[var(--color-primary)] h-2 rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }}></div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-[var(--color-text-muted)] font-medium uppercase tracking-wider">XP Total</span>
            <span className="text-sm font-bold text-yellow-500">{xp} ⭐</span>
          </div>
        </div>
      </div>

      <button
        onClick={() => setExplorerMode(true)}
        className={clsx(
          "flex items-center gap-3 w-full text-left p-3 rounded-md transition-colors border shadow-sm",
          isExplorerMode
            ? "bg-[var(--color-primary)]/20 border-[var(--color-primary)]/50 text-[var(--color-primary)] font-semibold"
            : "bg-[var(--color-dark-bg)] hover:bg-[var(--color-dark-bg)]/80 border-[var(--color-border)] text-[var(--color-text-main)]"
        )}
      >
        <PlaySquare size={18} className={isExplorerMode ? "text-[var(--color-primary)]" : "text-[var(--color-text-muted)]"} />
        <span>Explorador Libre</span>
      </button>

      <div className="flex flex-col gap-6">
        {levels.map((level, idx) => {
          const levelLessons = lessons.filter(l => l.level === level);
          if (levelLessons.length === 0) return null;

          return (
            <div key={level}>
              <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
                Nivel {level}: {levelNames[idx]}
              </h2>
              <div className="flex flex-col gap-2">
                {levelLessons.map(lesson => {
                  const isCompleted = completedLessons.includes(lesson.id);
                  const isCurrent = currentLessonId === lesson.id && !isExplorerMode;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => setCurrentLesson(lesson.id)}
                      className={clsx(
                        "flex items-center gap-3 w-full text-left p-2 rounded-md transition-colors",
                        isCurrent ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)] font-semibold" : "hover:bg-[var(--color-dark-bg)] text-[var(--color-text-main)]"
                      )}
                    >
                      {isCompleted ? (
                        <CheckCircle size={16} className="text-[var(--color-success)] shrink-0" />
                      ) : (
                        <Circle size={16} className={clsx("shrink-0", isCurrent ? "text-[var(--color-primary)]" : "text-[var(--color-border)]")} />
                      )}
                      <span className="text-sm truncate" title={lesson.title}>{lesson.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
