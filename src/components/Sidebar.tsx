import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, DatabaseZap, Award, Zap, X } from 'lucide-react';

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  const { currentLessonId, setCurrentLesson, completedLessons, xp, badges } = useStore();

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

  // Calculate total progress
  const totalLessons = lessons.length;
  const progressPercent = Math.round((completedLessons.length / totalLessons) * 100);

  return (
    <aside className="w-72 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6 shadow-xl relative">
      {onClose && (
        <button
          onClick={onClose}
          className="md:hidden absolute top-4 right-4 text-[var(--color-text-muted)] hover:text-white"
        >
          <X size={24} />
        </button>
      )}

      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-6 flex items-center gap-2">
          <DatabaseZap className="text-[var(--color-primary)]" /> SQL Master
        </h1>

        {/* Gamification Stats */}
        <div className="bg-[var(--color-dark-bg)] p-3 rounded-md border border-[var(--color-border)] mb-4 shadow-sm">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold text-[var(--color-text-muted)] flex items-center gap-1">
              <Zap size={14} className="text-yellow-400" /> XP Total
            </span>
            <span className="font-bold text-yellow-400">{xp}</span>
          </div>

          <div className="w-full bg-gray-700 rounded-full h-2.5 mb-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[var(--color-primary)] to-blue-400 h-2.5 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
          <div className="text-xs text-right text-[var(--color-text-muted)]">{progressPercent}% completado</div>

          {badges.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {badges.map(b => (
                <div key={b} title={b} className="bg-yellow-500/20 text-yellow-500 p-1.5 rounded-full shadow-sm hover:scale-110 transition-transform cursor-help">
                  <Award size={16} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-6 pb-6">
        <div>
           <button
             onClick={() => {
               setCurrentLesson('explorer');
               if (onClose) onClose();
             }}
             className={clsx(
               "flex items-center gap-3 w-full text-left p-2.5 rounded-md transition-all font-medium",
               currentLessonId === 'explorer'
                ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)] ring-1 ring-[var(--color-primary)]/50"
                : "hover:bg-[var(--color-dark-bg)] text-[var(--color-text-main)]"
             )}
           >
             <DatabaseZap size={18} className={currentLessonId === 'explorer' ? "text-[var(--color-primary)]" : "text-[var(--color-text-muted)]"} />
             <span className="text-sm truncate">Explorador Libre</span>
           </button>
        </div>

        {levels.map((level, idx) => {
          const levelLessons = lessons.filter(l => l.level === level);
          if (levelLessons.length === 0) return null;

          return (
            <div key={level}>
              <h2 className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-widest mb-3 px-2">
                Nivel {level}: {levelNames[idx]}
              </h2>
              <div className="flex flex-col gap-1.5">
                {levelLessons.map(lesson => {
                  const isCompleted = completedLessons.includes(lesson.id);
                  const isCurrent = currentLessonId === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => {
                        setCurrentLesson(lesson.id);
                        if (onClose) onClose();
                      }}
                      className={clsx(
                        "flex items-center gap-3 w-full text-left p-2.5 rounded-md transition-all text-sm group",
                        isCurrent
                          ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)] font-medium"
                          : "hover:bg-[var(--color-dark-bg)] text-[var(--color-text-main)]"
                      )}
                    >
                      {isCompleted ? (
                        <CheckCircle size={16} className="text-[var(--color-success)] min-w-[16px] shrink-0" />
                      ) : (
                        <Circle size={16} className={clsx("min-w-[16px] shrink-0 transition-colors", isCurrent ? "text-[var(--color-primary)]" : "text-[var(--color-border)] group-hover:text-gray-400")} />
                      )}
                      <span className="truncate" title={lesson.title}>{lesson.title}</span>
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
