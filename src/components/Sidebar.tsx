import { useStore } from '../store/useStore';
import { useMemo } from 'react';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Lock, Trophy } from 'lucide-react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons } = useStore();

  const completedSet = useMemo(() => new Set(completedLessons), [completedLessons]);
  const totalLessons = lessons.length;
  const progressPercentage = Math.round((completedSet.size / totalLessons) * 100);

  const levels = [1, 2, 3, 4, 5]; // Incluimos el nivel 5 que será para Explorador Libre
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro", "Explorador Libre"];

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-6">SQL Master</h1>
      </div>

      <div className="mb-6 p-4 bg-[var(--color-dark-bg)] rounded-lg border border-[var(--color-border)] shadow-sm">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider flex items-center gap-2">
            <Trophy size={16} className="text-[var(--color-primary)]" />
            Progreso
          </span>
          <span className="text-sm font-bold text-[var(--color-primary)]">{progressPercentage}%</span>
        </div>
        <div className="h-2 w-full bg-[var(--color-dark-panel)] rounded-full overflow-hidden border border-[var(--color-border)]">
          <div
            className="h-full bg-[var(--color-primary)] transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <p className="text-xs text-[var(--color-text-muted)] mt-2 text-right">
          {completedSet.size} de {totalLessons} lecciones
        </p>
      </div>

      <div className="flex flex-col gap-6">
        {levels.map((level, idx) => {
          const levelLessons = lessons.filter(l => l.level === level);
          const prevLevelLessons = lessons.filter(l => l.level === level - 1);
          // Nivel desbloqueado si es nivel 1, si es el explorador libre, o si se completó algo del nivel anterior
          const isLevelLocked = level > 1 && level < 5 && prevLevelLessons.length > 0 && !prevLevelLessons.some(l => completedSet.has(l.id));

          if (levelLessons.length === 0) return null;

          return (
            <div key={level} className={clsx("transition-opacity", isLevelLocked && "opacity-50")}>
              <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
                {level < 5 ? `Nivel ${level}: ` : ''}{levelNames[idx]}
              </h2>
              <div className="flex flex-col gap-2">
                {levelLessons.map(lesson => {
                  const isCompleted = completedSet.has(lesson.id);
                  const isCurrent = currentLessonId === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => !isLevelLocked && setCurrentLesson(lesson.id)}
                      disabled={isLevelLocked}
                      className={clsx(
                        "flex items-center gap-3 w-full text-left p-2 rounded-md transition-colors",
                        isCurrent ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)]" : "hover:bg-[var(--color-dark-bg)] text-[var(--color-text-main)]"
                      )}
                    >
                      {isLevelLocked ? (
                        <Lock size={16} className="text-[var(--color-border)]" />
                      ) : isCompleted ? (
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
