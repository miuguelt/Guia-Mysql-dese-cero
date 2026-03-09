import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Award, Star } from 'lucide-react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons, xp, badges } = useStore();

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];
  const levelColors = ["text-green-400", "text-blue-400", "text-yellow-400", "text-red-400"];

  const totalLessons = lessons.length;
  const progressPercent = Math.round((completedLessons.length / totalLessons) * 100) || 0;

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-4">SQL Master</h1>

        <div className="bg-[var(--color-dark-bg)] rounded-md p-3 border border-[var(--color-border)] mb-4 shadow-inner">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold text-[var(--color-text-muted)]">Progreso</span>
            <span className="text-xs font-bold text-[var(--color-primary)]">{progressPercent}%</span>
          </div>
          <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
            <div
              className="bg-[var(--color-primary)] h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>

        <div className="flex gap-2 mb-2">
          <div className="flex-1 bg-[var(--color-dark-bg)] rounded-md p-2 border border-[var(--color-border)] flex items-center justify-center gap-2 shadow-inner">
             <Star size={16} className="text-yellow-500" />
             <span className="font-bold text-sm">{xp} XP</span>
          </div>
          <div className="flex-1 bg-[var(--color-dark-bg)] rounded-md p-2 border border-[var(--color-border)] flex items-center justify-center gap-2 shadow-inner">
             <Award size={16} className="text-purple-500" />
             <span className="font-bold text-sm">{badges.length}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {levels.map((level, idx) => {
          const levelLessons = lessons.filter(l => l.level === level);
          if (levelLessons.length === 0) return null;

          return (
            <div key={level}>
              <h2 className={clsx("text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2", levelColors[idx])}>
                <span>Nivel {level}: {levelNames[idx]}</span>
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
