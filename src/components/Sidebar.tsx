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
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro", "Explorador"];

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6 shrink-0">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-4">SQL Master</h1>

        <div className="flex flex-col gap-1 mb-2">
          <div className="flex justify-between text-xs text-[var(--color-text-muted)]">
            <span>Progreso</span>
            <span>{progressPercentage}%</span>
          </div>
          <div className="w-full bg-[var(--color-dark-bg)] rounded-full h-2">
            <div
              className="bg-[var(--color-primary)] h-2 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {levels.map((level, idx) => {
          const levelLessons = lessons.filter(l => l.level === level);
          if (levelLessons.length === 0) return null;

          // Check if previous level is completed. Level 1 and 5 are always unlocked.
          let isLocked = false;
          if (level > 1 && level < 5) {
            const prevLevelLessons = lessons.filter(l => l.level === level - 1);
            isLocked = !prevLevelLessons.every(l => completedSet.has(l.id));
          }

          return (
            <div key={level} className={clsx(isLocked && "opacity-50")}>
              <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3 flex items-center gap-2">
                Nivel {level}: {levelNames[idx]}
                {isLocked && <Lock size={12} />}
              </h2>
              <div className="flex flex-col gap-2">
                {levelLessons.map(lesson => {
                  const isCompleted = completedSet.has(lesson.id);
                  const isCurrent = currentLessonId === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => {
                        if (!isLocked) setCurrentLesson(lesson.id);
                      }}
                      disabled={isLocked}
                      className={clsx(
                        "flex items-center gap-3 w-full text-left p-2 rounded-md transition-colors",
                        isCurrent
                          ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)]"
                          : isLocked
                            ? "cursor-not-allowed text-[var(--color-text-muted)]"
                            : "hover:bg-[var(--color-dark-bg)] text-[var(--color-text-main)]"
                      )}
                    >
                      {isLocked ? (
                        <Lock size={16} className="text-[var(--color-text-muted)] shrink-0" />
                      ) : isCompleted ? (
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
