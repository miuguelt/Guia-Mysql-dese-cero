import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Trophy, Star } from 'lucide-react';
import { useMemo } from 'react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons, xp } = useStore();

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

  const lessonsByLevel = useMemo(() => {
    const grouped: Record<number, typeof lessons> = {};
    levels.forEach(l => grouped[l] = []);
    lessons.forEach(l => {
      if (grouped[l.level]) {
        grouped[l.level].push(l);
      }
    });
    return grouped;
  }, []);

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-4">SQL Master</h1>

        {/* User Progress Profile */}
        <div className="bg-[var(--color-dark-bg)] border border-[var(--color-border)] rounded-md p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Tu Progreso</span>
            <Trophy size={16} className="text-yellow-500" />
          </div>
          <div className="flex items-center gap-2">
            <Star size={18} className="text-blue-400" />
            <span className="text-lg font-bold text-[var(--color-text-main)]">{xp} XP</span>
          </div>
          <div className="w-full bg-[var(--color-border)] rounded-full h-2 mt-1">
            <div className="bg-[var(--color-primary)] h-2 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (completedLessons.length / lessons.length) * 100)}%` }}></div>
          </div>
          <span className="text-[10px] text-right text-[var(--color-text-muted)] mt-1">{completedLessons.length} / {lessons.length} retos</span>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {levels.map((level, idx) => {
          const levelLessons = lessonsByLevel[level];
          if (!levelLessons || levelLessons.length === 0) return null;

          return (
            <div key={level}>
              <h2 className={clsx(
                "text-sm font-semibold uppercase tracking-wider mb-3",
                level === 1 ? "text-green-400" : level === 2 ? "text-blue-400" : level === 3 ? "text-yellow-400" : "text-red-400"
              )}>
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
