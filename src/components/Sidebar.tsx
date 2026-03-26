import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Trophy, Star } from 'lucide-react';

const LEVELS = [1, 2, 3, 4];
const LEVEL_NAMES = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons, xp, badges } = useStore();

  const groupedLessons = useMemo(() => {
    const groups: Record<number, typeof lessons> = {};
    for (const level of LEVELS) {
      groups[level] = [];
    }
    for (const lesson of lessons) {
      if (groups[lesson.level]) {
        groups[lesson.level].push(lesson);
      }
    }
    return groups;
  }, []);

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6 shrink-0">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-2">SQL Master</h1>

        {/* Gamification Stats */}
        <div className="flex flex-col gap-2 mt-4 bg-[var(--color-dark-bg)] p-3 rounded-lg border border-[var(--color-border)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-[var(--color-warning)]">
              <Star size={16} fill="currentColor" />
              <span className="font-bold text-sm">{xp} XP</span>
            </div>
          </div>
          {badges.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {badges.map(badge => (
                <div key={badge} className="flex items-center gap-1 bg-[var(--color-dark-panel)] text-xs px-2 py-1 rounded-full border border-[var(--color-primary)]/30 text-[var(--color-primary)]">
                  <Trophy size={12} />
                  <span>{badge}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {LEVELS.map((level, idx) => {
          const levelLessons = groupedLessons[level];
          if (!levelLessons || levelLessons.length === 0) return null;

          return (
            <div key={level}>
              <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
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
