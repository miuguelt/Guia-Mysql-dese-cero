import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, TerminalSquare, BookOpen, Shield, Star, Database } from 'lucide-react';

interface SidebarProps {
  mode: 'learning' | 'explorer';
  setMode: (mode: 'learning' | 'explorer') => void;
}

export function Sidebar({ mode, setMode }: SidebarProps) {
  const { currentLessonId, setCurrentLesson, completedLessons, xp, badges } = useStore();

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-2 flex items-center gap-2">
          <Database className="w-5 h-5" />
          SQL Master
        </h1>
        <div className="flex flex-col gap-2 mt-4 bg-[var(--color-dark-bg)] p-3 rounded-lg border border-[var(--color-border)]">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[var(--color-text-muted)] flex items-center gap-1"><Star size={14} className="text-yellow-500"/> XP:</span>
            <span className="font-mono font-bold text-[var(--color-primary)]">{xp}</span>
          </div>
          {badges.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {badges.map(b => (
                <span key={b} title={b} className="text-xs bg-yellow-500/20 text-yellow-500 px-1.5 py-0.5 rounded flex items-center gap-1">
                  <Shield size={12} /> {b}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex bg-[var(--color-dark-bg)] p-1 rounded-md border border-[var(--color-border)]">
        <button
          onClick={() => setMode('learning')}
          className={clsx(
            "flex-1 text-sm py-1.5 flex items-center justify-center gap-2 rounded transition-colors",
            mode === 'learning' ? "bg-[var(--color-primary)] text-white" : "text-[var(--color-text-muted)] hover:text-white"
          )}
        >
          <BookOpen size={16} /> Aprender
        </button>
        <button
          onClick={() => setMode('explorer')}
          className={clsx(
            "flex-1 text-sm py-1.5 flex items-center justify-center gap-2 rounded transition-colors",
            mode === 'explorer' ? "bg-[var(--color-primary)] text-white" : "text-[var(--color-text-muted)] hover:text-white"
          )}
        >
          <TerminalSquare size={16} /> Explorar
        </button>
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
