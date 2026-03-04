import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Lock, Trash2, Database } from 'lucide-react';

export function Sidebar({ onFreeExplore }: { onFreeExplore: (enabled: boolean) => void }) {
  const { currentLessonId, setCurrentLesson, completedLessons, resetProgress } = useStore();

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

  const progressPercentage = Math.round((completedLessons.length / lessons.length) * 100) || 0;

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full flex flex-col">
      <div className="p-4 border-b border-[var(--color-border)]">
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-4">SQL Master</h1>

        <div className="flex flex-col gap-1 mb-2">
          <div className="flex justify-between items-center text-xs text-[var(--color-text-muted)]">
            <span>Progreso Total</span>
            <span>{progressPercentage}%</span>
          </div>
          <div className="w-full bg-[var(--color-dark-bg)] rounded-full h-2.5">
            <div className="bg-[var(--color-primary)] h-2.5 rounded-full transition-all duration-500" style={{ width: `${progressPercentage}%` }}></div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
        <button
          onClick={() => onFreeExplore(true)}
          className="flex items-center gap-3 w-full text-left p-3 rounded-md transition-colors bg-[var(--color-dark-bg)] hover:bg-[var(--color-border)] text-[var(--color-primary)] shadow-sm font-semibold mb-2"
        >
          <Database size={18} />
          <span>Explorador Libre</span>
        </button>
        {levels.map((level, idx) => {
          const levelLessons = lessons.filter(l => l.level === level);
          if (levelLessons.length === 0) return null;

          // Un nivel está bloqueado si no es el nivel 1 y el usuario no ha completado
          // todas las lecciones del nivel anterior.
          let isLocked = false;
          if (level > 1) {
            const previousLevelLessons = lessons.filter(l => l.level === level - 1);
            const completedPrevLessons = previousLevelLessons.filter(l => completedLessons.includes(l.id));
            isLocked = completedPrevLessons.length < previousLevelLessons.length;
          }

          return (
            <div key={level} className={clsx(isLocked && "opacity-50")}>
              <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3 flex items-center gap-2">
                Nivel {level}: {levelNames[idx]}
                {isLocked && <Lock size={14} />}
              </h2>
              <div className="flex flex-col gap-2">
                {levelLessons.map(lesson => {
                  const isCompleted = completedLessons.includes(lesson.id);
                  const isCurrent = currentLessonId === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      disabled={isLocked}
                      onClick={() => {
                        setCurrentLesson(lesson.id);
                        onFreeExplore(false);
                      }}
                      className={clsx(
                        "flex items-center gap-3 w-full text-left p-2 rounded-md transition-colors",
                        isLocked ? "cursor-not-allowed" : "hover:bg-[var(--color-dark-bg)]",
                        isCurrent && !isLocked ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)]" : "text-[var(--color-text-main)]",
                        isLocked && "text-[var(--color-text-muted)]"
                      )}
                    >
                      {isCompleted ? (
                        <CheckCircle size={16} className="text-[var(--color-success)] shrink-0" />
                      ) : (
                        <Circle size={16} className={clsx("shrink-0", isCurrent && !isLocked ? "text-[var(--color-primary)]" : "text-[var(--color-border)]")} />
                      )}
                      <span className="text-sm truncate" title={lesson.title}>{lesson.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-[var(--color-border)]">
        <button
          onClick={() => {
            if (window.confirm("¿Estás seguro de que quieres reiniciar todo tu progreso?")) {
              resetProgress();
              onFreeExplore(false);
            }
          }}
          className="flex items-center justify-center gap-2 w-full p-2 text-sm text-[var(--color-error)] hover:bg-[var(--color-error)]/10 rounded-md transition-colors"
        >
          <Trash2 size={16} />
          Reiniciar Progreso
        </button>
      </div>
    </aside>
  );
}
