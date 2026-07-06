import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Lock } from 'lucide-react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons } = useStore();

  const levels = [1, 2, 3, 4, 5];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro", "Sandbox"];

  const completedSet = useMemo(() => new Set(completedLessons), [completedLessons]);

  const progress = Math.round((completedSet.size / (lessons.length - 1)) * 100);

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-2">SQL Master</h1>
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-xs text-[var(--color-text-muted)] font-mono">
            <span>Progreso</span>
            <span>{Math.min(progress, 100)}%</span>
          </div>
          <div className="h-2 w-full bg-[var(--color-dark-bg)] rounded-full overflow-hidden">
             <div
                className="h-full bg-[var(--color-primary)] transition-all duration-500"
                style={{ width: `${Math.min(progress, 100)}%` }}
             ></div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {levels.map((level, idx) => {
          const levelLessons = lessons.filter(l => l.level === level);
          if (levelLessons.length === 0) return null;

          // Simple lock logic: Level N is unlocked if at least one lesson from Level N-1 is completed
          // (or if it's Level 1). Sandbox (Level 5) is always unlocked.
          const isUnlocked = level === 1 || level === 5 || levelLessons.some(l => completedSet.has(l.id)) ||
                             lessons.filter(l => l.level === level - 1).some(l => completedSet.has(l.id));

          return (
            <div key={level} className={clsx(!isUnlocked && "opacity-50")}>
              <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3 flex items-center justify-between">
                <span>Nivel {level}: {levelNames[idx]}</span>
                {!isUnlocked && <Lock size={12} />}
              </h2>
              <div className="flex flex-col gap-2">
                {levelLessons.map(lesson => {
                  const isCompleted = completedSet.has(lesson.id);
                  const isCurrent = currentLessonId === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => isUnlocked && setCurrentLesson(lesson.id)}
                      disabled={!isUnlocked}
                      className={clsx(
                        "flex items-center gap-3 w-full text-left p-2 rounded-md transition-colors",
                        isCurrent ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)]" : "hover:bg-[var(--color-dark-bg)] text-[var(--color-text-main)]",
                        !isUnlocked && "cursor-not-allowed"
                      )}
                    >
                      {lesson.isFreeExplorer ? (
                        <div className="w-4 flex justify-center text-[var(--color-text-muted)]">🚀</div>
                      ) : isCompleted ? (
                        <CheckCircle size={16} className="text-[var(--color-success)] min-w-[16px]" />
                      ) : (
                        <Circle size={16} className={clsx("min-w-[16px]", isCurrent ? "text-[var(--color-primary)]" : "text-[var(--color-border)]")} />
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
