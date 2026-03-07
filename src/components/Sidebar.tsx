import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Database, BookOpen } from 'lucide-react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons, mode, setMode } = useStore();

  const completedLessonsSet = useMemo(() => new Set(completedLessons), [completedLessons]);

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-6">SQL Master</h1>

        <div className="flex gap-2 p-1 bg-[var(--color-dark-bg)] rounded-md mb-6">
          <button
            onClick={() => setMode('learning')}
            className={clsx(
              "flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-sm transition-colors",
              mode === 'learning'
                ? "bg-[var(--color-dark-panel)] text-[var(--color-primary)] shadow-sm"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
            )}
          >
            <BookOpen size={16} />
            Lecciones
          </button>
          <button
            onClick={() => setMode('explorer')}
            className={clsx(
              "flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-sm transition-colors",
              mode === 'explorer'
                ? "bg-[var(--color-dark-panel)] text-[var(--color-primary)] shadow-sm"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
            )}
          >
            <Database size={16} />
            Explorador
          </button>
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
                  const isCompleted = completedLessonsSet.has(lesson.id);
                  const isCurrent = mode === 'learning' && currentLessonId === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => {
                        setCurrentLesson(lesson.id);
                        if (mode !== 'learning') setMode('learning');
                      }}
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
