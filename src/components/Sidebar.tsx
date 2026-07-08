import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Lock } from 'lucide-react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons, currentLevel } = useStore();

  const completedSet = useMemo(() => new Set(completedLessons), [completedLessons]);


  // Total completable lessons (excluding Free Explorer)
  const totalCompletable = lessons.filter(l => !l.isFreeExplorer).length;
  const validCompletedCount = completedLessons.filter(id => lessons.find(l => l.id === id && !l.isFreeExplorer)).length;
  const percent = totalCompletable > 0 ? Math.round((validCompletedCount / totalCompletable) * 100) : 0;


  const levels = [1, 2, 3, 4, 5];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro", "Sandbox"];

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-4">SQL Master</h1>
        <div className="w-full bg-[var(--color-dark-bg)] rounded-full h-2.5 mb-2 border border-[var(--color-border)]">
          <div className="bg-[var(--color-primary)] h-2.5 rounded-full transition-all duration-500" style={{ width: `${Math.min(percent, 100)}%` }}></div>
        </div>
        <p className="text-xs text-[var(--color-text-muted)] text-right">{Math.min(percent, 100)}% Completado</p>
      </div>

      <div className="flex flex-col gap-6">
        {levels.map((level, idx) => {
          const levelLessons = lessons.filter(l => l.level === level);
          if (levelLessons.length === 0) return null;
          const isLocked = level > currentLevel;

          return (
            <div key={level} className={clsx(isLocked && "opacity-50")}>
              <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3 flex items-center justify-between">
                <span>Nivel {level}: {levelNames[idx]}</span>
                {isLocked && <Lock size={14} />}
              </h2>
              <div className="flex flex-col gap-2">
                {levelLessons.map(lesson => {
                  const isCompleted = completedSet.has(lesson.id);
                  const isCurrent = currentLessonId === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => !isLocked && setCurrentLesson(lesson.id)}
                      disabled={isLocked}
                      className={clsx(
                        "flex items-center gap-3 w-full text-left p-2 rounded-md transition-colors",
                        isCurrent ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)]" : "hover:bg-[var(--color-dark-bg)] text-[var(--color-text-main)]",
                        isLocked && "cursor-not-allowed hover:bg-transparent"
                      )}
                    >
                      {isCompleted ? (
                        <CheckCircle size={16} className="text-[var(--color-success)]" />
                      ) : (
                        <Circle size={16} className={isCurrent ? "text-[var(--color-primary)]" : "text-[var(--color-border)]"} />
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
