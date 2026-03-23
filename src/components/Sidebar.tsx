import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { lessons, type Lesson } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Trophy, Star } from 'lucide-react';

const LEVELS = [1, 2, 3, 4];
const LEVEL_NAMES = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons, xp, badges } = useStore();

  const lessonsByLevel = useMemo(() => {
    const grouped: Record<number, Lesson[]> = {};
    LEVELS.forEach(l => { grouped[l] = []; });
    lessons.forEach(l => {
      if (grouped[l.level]) {
        grouped[l.level].push(l);
      }
    });
    return grouped;
  }, []);

  const progressPercentage = Math.round((completedLessons.length / lessons.length) * 100) || 0;

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6 shrink-0">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-primary)] mb-4 flex items-center gap-2">
          <Trophy size={24} className="text-yellow-500" />
          SQL Master
        </h1>

        <div className="bg-[var(--color-dark-bg)] p-3 rounded-lg border border-[var(--color-border)]">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Progreso</span>
            <span className="text-xs font-bold text-[var(--color-primary)]">{progressPercentage}%</span>
          </div>
          <div className="w-full bg-[var(--color-border)] rounded-full h-2 mb-3">
            <div className="bg-[var(--color-primary)] h-2 rounded-full transition-all duration-500" style={{ width: `${progressPercentage}%` }}></div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Experiencia</span>
            <span className="text-sm font-bold text-yellow-400 flex items-center gap-1">
              {xp} <Star size={14} className="fill-current" />
            </span>
          </div>
        </div>

        {badges.length > 0 && (
          <div className="mt-4">
            <h3 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Insignias</h3>
            <div className="flex flex-wrap gap-2">
              {badges.map(b => (
                <div key={b.id} className="text-2xl" title={b.name}>{b.icon}</div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-6 flex-1">
        {LEVELS.map((level, idx) => {
          const levelLessons = lessonsByLevel[level];
          if (!levelLessons || levelLessons.length === 0) return null;

          const levelColors = [
            "text-green-400",  // 1
            "text-blue-400",   // 2
            "text-yellow-400", // 3
            "text-red-400"     // 4
          ];

          return (
            <div key={level}>
              <h2 className={clsx("text-sm font-bold uppercase tracking-wider mb-3", levelColors[idx])}>
                Nivel {level}: {LEVEL_NAMES[idx]}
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
