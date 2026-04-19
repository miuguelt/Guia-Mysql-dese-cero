import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle } from 'lucide-react';

const LEVELS = [1, 2, 3, 4];
const LEVEL_NAMES = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons } = useStore();

  const lessonsByLevel = useMemo(() => {
    const grouped: Record<number, typeof lessons> = { 1: [], 2: [], 3: [], 4: [] };
    lessons.forEach(l => {
      if (grouped[l.level]) {
        grouped[l.level].push(l);
      }
    });
    return grouped;
  }, []);

  const totalLessons = lessons.length;
  const progressPercentage = totalLessons > 0 ? Math.round((completedLessons.length / totalLessons) * 100) : 0;

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-2">SQL Master</h1>

        {/* Progress bar */}
        <div className="flex flex-col gap-1 mb-4 mt-4">
          <div className="flex justify-between text-xs text-[var(--color-text-muted)]">
            <span>Progreso</span>
            <span>{progressPercentage}%</span>
          </div>
          <div className="w-full bg-[var(--color-dark-bg)] rounded-full h-2">
            <div
              className="bg-[var(--color-primary)] h-2 rounded-full transition-all duration-500 ease-in-out"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6 pb-4">
        {LEVELS.map((level, idx) => {
          const levelLessons = lessonsByLevel[level];
          if (levelLessons.length === 0) return null;

          return (
            <div key={level}>
              <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
                Nivel {level}: {LEVEL_NAMES[idx]}
              </h2>
              <div className="flex flex-col gap-2">
                {levelLessons.map(lesson => {
                  const isCompleted = completedLessons.includes(lesson.id);
                  const isCurrent = currentLessonId === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => setCurrentLesson(lesson.id)}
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
