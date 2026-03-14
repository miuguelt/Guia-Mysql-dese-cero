import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, BookOpen, Compass } from 'lucide-react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons, mode, setMode, xp, badges } = useStore();

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-4">SQL Master</h1>

        <div className="mb-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[var(--color-text-muted)] font-medium">Experiencia</span>
            <span className="font-mono text-[var(--color-success)] font-bold">{xp} XP</span>
          </div>
          {badges.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {badges.map(badge => (
                <span key={badge} className="px-2 py-0.5 rounded-full bg-[var(--color-primary)]/20 text-[var(--color-primary)] text-xs font-semibold border border-[var(--color-primary)]/30">
                  {badge}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex bg-[var(--color-dark-bg)] p-1 rounded-lg border border-[var(--color-border)]">
          <button
            onClick={() => setMode('learning')}
            className={clsx(
              "flex-1 flex items-center justify-center gap-2 py-1.5 text-sm font-medium rounded-md transition-colors",
              mode === 'learning' ? "bg-[var(--color-primary)] text-[var(--color-dark-bg)]" : "text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
            )}
          >
            <BookOpen size={16} />
            Aprender
          </button>
          <button
            onClick={() => setMode('explorer')}
            className={clsx(
              "flex-1 flex items-center justify-center gap-2 py-1.5 text-sm font-medium rounded-md transition-colors",
              mode === 'explorer' ? "bg-[var(--color-primary)] text-[var(--color-dark-bg)]" : "text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
            )}
          >
            <Compass size={16} />
            Explorar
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
