import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Trophy, Medal, Compass, BookOpen } from 'lucide-react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons, xp, badges, mode, setMode } = useStore();

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-4">SQL Master</h1>

        {/* Gamification Stats */}
        <div className="bg-[var(--color-dark-bg)] p-3 rounded-md border border-[var(--color-border)] mb-4 flex flex-col gap-2">
          <div className="flex justify-between items-center text-sm">
            <span className="text-[var(--color-text-muted)] flex items-center gap-1"><Trophy size={14} className="text-yellow-500"/> XP</span>
            <span className="font-bold text-[var(--color-text-main)]">{xp}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-[var(--color-text-muted)] flex items-center gap-1"><Medal size={14} className="text-blue-400"/> Insignias</span>
            <span className="font-bold text-[var(--color-text-main)]">{badges.length}</span>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="flex bg-[var(--color-dark-bg)] rounded-md border border-[var(--color-border)] p-1 mb-6">
          <button
            onClick={() => setMode('learning')}
            className={clsx(
              "flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-semibold rounded transition-colors",
              mode === 'learning' ? "bg-[var(--color-primary)] text-[var(--color-dark-bg)]" : "text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
            )}
          >
            <BookOpen size={14} /> Lecciones
          </button>
          <button
            onClick={() => setMode('explorer')}
            className={clsx(
              "flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-semibold rounded transition-colors",
              mode === 'explorer' ? "bg-green-500 text-[var(--color-dark-bg)]" : "text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
            )}
          >
            <Compass size={14} /> Explorar
          </button>
        </div>
      </div>

      <div className={clsx("flex flex-col gap-6", mode === 'explorer' && "opacity-50 pointer-events-none")}>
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
