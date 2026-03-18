import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Compass } from 'lucide-react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons, appMode, setAppMode } = useStore();

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

  // Use a Set for O(1) lookups
  const completedSet = useMemo(() => new Set(completedLessons), [completedLessons]);

  const totalLessons = lessons.length;
  const progressPercentage = Math.round((completedSet.size / totalLessons) * 100);

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-blue-400 mb-6 tracking-tight">SQL Master</h1>

        <div className="mb-6 bg-[var(--color-dark-bg)] p-3 rounded-lg border border-[var(--color-border)]">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase">Progreso Global</span>
            <span className="text-xs font-bold text-[var(--color-primary)]">{progressPercentage}%</span>
          </div>
          <div className="w-full bg-[var(--color-border)] rounded-full h-2">
            <div
              className="bg-[var(--color-primary)] h-2 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        <button
          onClick={() => setAppMode(appMode === 'learning' ? 'free_explorer' : 'learning')}
          className={clsx(
            "flex items-center gap-2 w-full p-2 rounded-md font-medium transition-colors border text-sm",
            appMode === 'free_explorer'
              ? "bg-[var(--color-primary)]/20 border-[var(--color-primary)]/50 text-[var(--color-primary)]"
              : "bg-transparent border-[var(--color-border)] hover:bg-[var(--color-dark-bg)] text-[var(--color-text-main)]"
          )}
        >
          <Compass size={18} />
          {appMode === 'learning' ? 'Modo Explorador Libre' : 'Volver a Lecciones'}
        </button>
      </div>

      <div className="flex flex-col gap-6">
        {levels.map((level, idx) => {
          const levelLessons = lessons.filter(l => l.level === level);
          if (levelLessons.length === 0) return null;

          return (
            <div key={level}>
              <h2 className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-3 px-2">
                Nivel {level}: {levelNames[idx]}
              </h2>
              <div className="flex flex-col gap-1">
                {levelLessons.map(lesson => {
                  const isCompleted = completedSet.has(lesson.id);
                  const isCurrent = currentLessonId === lesson.id && appMode === 'learning';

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
