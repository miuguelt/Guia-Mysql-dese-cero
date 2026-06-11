import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Trophy } from 'lucide-react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons } = useStore();

  const completedSet = useMemo(() => new Set(completedLessons), [completedLessons]);

  const levels = [1, 2, 3, 4, 5];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro", "Explorador"];

  const progressPercentage = Math.round((completedSet.size / (lessons.length - 1)) * 100) || 0; // -1 for Free Explorer

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-2 flex items-center gap-2">
          <Trophy size={20} className="text-yellow-500" />
          SQL Master
        </h1>

        {/* Progress Bar */}
        <div className="flex flex-col gap-1 mt-4">
          <div className="flex justify-between text-xs text-[var(--color-text-muted)]">
            <span>Progreso Total</span>
            <span>{Math.min(progressPercentage, 100)}%</span>
          </div>
          <div className="w-full bg-[var(--color-dark-bg)] rounded-full h-2">
            <div
              className="bg-[var(--color-primary)] h-2 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(progressPercentage, 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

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
                  const isCompleted = completedSet.has(lesson.id);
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
