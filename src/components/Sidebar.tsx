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
    LEVELS.forEach(level => {
      grouped[level] = lessons.filter(l => l.level === level);
    });
    return grouped;
  }, []);

  const totalLessons = lessons.length;
  const progressPercent = Math.round((completedLessons.length / totalLessons) * 100);

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto flex flex-col">
      <div className="p-4 border-b border-[var(--color-border)]">
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-4">SQL Master</h1>

        {/* Gamification Panel */}
        <div className="bg-[var(--color-dark-bg)] p-3 rounded-md border border-[var(--color-border)] mb-2 shadow-inner">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase">Progreso</span>
            <span className="text-xs font-bold text-[var(--color-primary)]">{progressPercent}%</span>
          </div>
          <div className="w-full bg-[var(--color-dark-panel)] rounded-full h-2 mb-4 overflow-hidden border border-[var(--color-border)]">
            <div
              className="bg-[var(--color-primary)] h-2 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          <div className="flex items-center gap-2 mb-2">
            <Star size={16} className="text-yellow-500" />
            <span className="text-sm font-bold text-[var(--color-text-main)]">{xp} XP</span>
          </div>

          {badges.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {badges.map((badge, i) => (
                <div key={i} className="group relative">
                  <Trophy size={18} className="text-yellow-400 cursor-pointer" />
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black text-xs text-white px-2 py-1 rounded whitespace-nowrap pointer-events-none z-10">
                    {badge}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-4 flex flex-col gap-6 flex-1">
        {LEVELS.map((level, idx) => {
          const levelLessons = lessonsByLevel[level];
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
  );
}
