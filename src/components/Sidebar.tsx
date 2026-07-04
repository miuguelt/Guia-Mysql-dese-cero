import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Lock } from 'lucide-react';
import { useMemo } from 'react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons } = useStore();

  const levels = [1, 2, 3, 4, 5];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro", "Sandbox"];

  const completedSet = useMemo(() => new Set(completedLessons), [completedLessons]);

  // Calculate progress
  const standardLessons = lessons.filter(l => !l.isFreeExplorer);
  const completedStandardCount = standardLessons.filter(l => completedSet.has(l.id)).length;
  const progressPercentage = standardLessons.length > 0
    ? Math.round((completedStandardCount / standardLessons.length) * 100)
    : 0;

  // Determine unlocked levels based on completing the previous level's lessons
  const unlockedLevels = new Set([1]); // Level 1 is always unlocked
  for (let lvl = 2; lvl <= 5; lvl++) {
    const prevLevelLessons = lessons.filter(l => l.level === lvl - 1);
    if (prevLevelLessons.length > 0 && prevLevelLessons.every(l => completedSet.has(l.id))) {
      unlockedLevels.add(lvl);
    }
  }

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-2">SQL Master</h1>

        {/* Progress Bar */}
        <div className="flex flex-col gap-1 mb-6">
          <div className="flex justify-between text-xs text-[var(--color-text-muted)] font-medium">
            <span>Progreso</span>
            <span>{progressPercentage}%</span>
          </div>
          <div className="w-full h-2 bg-[var(--color-dark-bg)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--color-primary)] transition-all duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {levels.map((level, idx) => {
          const levelLessons = lessons.filter(l => l.level === level);
          if (levelLessons.length === 0) return null;

          const isUnlocked = unlockedLevels.has(level);

          return (
            <div key={level} className={clsx(!isUnlocked && "opacity-50 pointer-events-none")}>
              <div className="flex items-center gap-2 mb-3">
                {!isUnlocked && <Lock size={14} className="text-[var(--color-text-muted)]" />}
                <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  Nivel {level}: {levelNames[idx]}
                </h2>
              </div>

              <div className="flex flex-col gap-2">
                {levelLessons.map(lesson => {
                  const isCompleted = completedSet.has(lesson.id);
                  const isCurrent = currentLessonId === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => isUnlocked && setCurrentLesson(lesson.id)}
                      className={clsx(
                        "flex items-center gap-3 w-full text-left p-2 rounded-md transition-colors",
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
