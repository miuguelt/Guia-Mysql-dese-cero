import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Database, BookOpen } from 'lucide-react';
import { useMemo } from 'react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons, appMode, setAppMode } = useStore();

  const completedSet = useMemo(() => new Set(completedLessons), [completedLessons]);

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-6">SQL Master</h1>

        <div className="flex bg-[var(--color-dark-bg)] rounded-md p-1 mb-6">
          <button
            onClick={() => setAppMode('learning')}
            className={clsx(
              "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded text-sm font-medium transition-colors",
              appMode === 'learning'
                ? "bg-[var(--color-primary)] text-white shadow-sm"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
            )}
          >
            <BookOpen size={16} />
            <span>Aprendizaje</span>
          </button>
          <button
            onClick={() => setAppMode('explorer')}
            className={clsx(
              "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded text-sm font-medium transition-colors",
              appMode === 'explorer'
                ? "bg-[var(--color-primary)] text-white shadow-sm"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
            )}
          >
            <Database size={16} />
            <span>Explorador</span>
          </button>
        </div>
      </div>

      <div className={clsx("flex flex-col gap-6", appMode === 'explorer' && "opacity-50 pointer-events-none")}>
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
