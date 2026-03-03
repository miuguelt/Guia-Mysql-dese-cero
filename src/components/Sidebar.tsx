import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Lock } from 'lucide-react';

export function Sidebar({ isMobileOpen, setMobileOpen }: { isMobileOpen?: boolean; setMobileOpen?: (val: boolean) => void }) {
  const { currentLessonId, setCurrentLesson, completedLessons } = useStore();

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

  // Calcular progreso general
  const progressPercentage = Math.round((completedLessons.length / lessons.length) * 100);

  // Helper para verificar si un nivel anterior está completo
  const isLevelUnlocked = (level: number) => {
    if (level === 1) return true;
    const prevLevelLessons = lessons.filter(l => l.level === level - 1);
    const prevLevelCompleted = prevLevelLessons.every(l => completedLessons.includes(l.id));
    return prevLevelCompleted;
  };

  const completedCount = completedLessons.length;
  let rank = "Novato";
  if (completedCount >= 5) rank = "Aprendiz";
  if (completedCount >= 10) rank = "Desarrollador";
  if (completedCount >= 14) rank = "Maestro SQL";

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen?.(false)}
        />
      )}

      <aside className={clsx(
        "fixed lg:static top-0 left-0 z-50 w-72 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto flex flex-col transition-transform duration-300",
        isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="p-6 shrink-0">
          <h1 className="text-2xl font-bold text-[var(--color-primary)] mb-6">SQL Master</h1>

          <div className="bg-[var(--color-dark-bg)] rounded-lg p-4 border border-[var(--color-border)] mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-semibold text-[var(--color-text-muted)]">Progreso</span>
              <span className="text-xs font-bold text-[var(--color-primary)]">{progressPercentage}%</span>
            </div>
            <div className="w-full bg-[var(--color-border)] rounded-full h-2.5">
              <div
                className="bg-[var(--color-primary)] h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
            <div className="mt-3 text-xs text-[var(--color-text-muted)] flex justify-between">
              <span>Rango: <strong>{rank}</strong></span>
              <span>{completedLessons.length} / {lessons.length}</span>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-6 flex flex-col gap-6">
          {levels.map((level, idx) => {
            const levelLessons = lessons.filter(l => l.level === level);
            if (levelLessons.length === 0) return null;

            const unlocked = isLevelUnlocked(level);

            return (
              <div key={level}>
                <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3 flex items-center justify-between">
                  <span>Nivel {level}: {levelNames[idx]}</span>
                  {!unlocked && <Lock size={14} className="text-[var(--color-border)]" />}
                </h2>
                <div className="flex flex-col gap-2">
                  {levelLessons.map(lesson => {
                    const isCompleted = completedLessons.includes(lesson.id);
                    const isCurrent = currentLessonId === lesson.id;

                    return (
                      <button
                        key={lesson.id}
                        disabled={!unlocked}
                        onClick={() => {
                          setCurrentLesson(lesson.id);
                          setMobileOpen?.(false);
                        }}
                        className={clsx(
                          "flex items-center gap-3 w-full text-left p-2 rounded-md transition-colors",
                          !unlocked && "opacity-50 cursor-not-allowed",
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
    </>
  );
}
