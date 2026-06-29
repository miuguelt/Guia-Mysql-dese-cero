import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Lock } from 'lucide-react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons } = useStore();

  const completedSet = useMemo(() => new Set(completedLessons), [completedLessons]);
  const progressPercentage = Math.round((completedSet.size / lessons.length) * 100) || 0;

  const levels = [1, 2, 3, 4, 5];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro", "Explorador Libre"];

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full flex flex-col">
      <div className="p-4 border-b border-[var(--color-border)]">
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-4">SQL Master</h1>
        <div className="w-full bg-[var(--color-dark-bg)] rounded-full h-2.5 mb-1 border border-[var(--color-border)]">
          <div className="bg-[var(--color-success)] h-2.5 rounded-full transition-all duration-500" style={{ width: `${progressPercentage}%` }}></div>
        </div>
        <div className="text-xs text-[var(--color-text-muted)] text-right">{progressPercentage}% Completado</div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
        {levels.map((level, idx) => {
          const levelLessons = lessons.filter(l => l.level === level);
          if (levelLessons.length === 0) return null;

          // Simple logic to unlock the next level when the previous level is completely done
          // Or just unlock everything for an explorer tool. Let's make level 5 always unlocked,
          // and other levels unlocked if all previous level's lessons are in completedSet.
          let isLocked = false;
          if (level > 1 && level < 5) {
            const previousLevelLessons = lessons.filter(l => l.level === level - 1);
            if (previousLevelLessons.length > 0) {
              isLocked = !previousLevelLessons.every(l => completedSet.has(l.id));
            }
          }

          return (
            <div key={level} className={clsx(isLocked && "opacity-60")}>
              <div className="flex items-center gap-2 mb-3">
                <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  Nivel {level}: {levelNames[idx]}
                </h2>
                {isLocked && <Lock size={14} className="text-[var(--color-text-muted)]" />}
              </div>
              <div className="flex flex-col gap-2">
                {levelLessons.map(lesson => {
                  const isCompleted = completedSet.has(lesson.id);
                  const isCurrent = currentLessonId === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      disabled={isLocked}
                      onClick={() => setCurrentLesson(lesson.id)}
                      className={clsx(
                        "flex items-center gap-3 w-full text-left p-2 rounded-md transition-colors",
                        isLocked ? "cursor-not-allowed hover:bg-transparent" :
                        isCurrent ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)]" : "hover:bg-[var(--color-dark-bg)] text-[var(--color-text-main)]"
                      )}
                    >
                      {isCompleted ? (
                        <CheckCircle size={16} className="text-[var(--color-success)] shrink-0" />
                      ) : (
                        <Circle size={16} className={clsx("shrink-0", isCurrent ? "text-[var(--color-primary)]" : "text-[var(--color-border)]")} />
                      )}
                      <span className="text-sm truncate">{lesson.title}</span>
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
