import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { lessons, type Lesson } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Trophy, Star } from 'lucide-react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons, xp, badges } = useStore();

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

  // Optimización de la búsqueda de lecciones (O(1))
  const lessonsByLevel = useMemo(() => {
    const lookup: Record<number, Lesson[]> = { 1: [], 2: [], 3: [], 4: [] };
    lessons.forEach(l => {
      if (lookup[l.level]) lookup[l.level].push(l);
    });
    return lookup;
  }, []);

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-primary)] flex items-center gap-2 mb-2">
          <Trophy className="text-yellow-500" size={24} />
          SQL Master
        </h1>
        <div className="flex items-center gap-2 text-[var(--color-text-muted)] bg-[var(--color-dark-bg)] p-2 rounded-md border border-[var(--color-border)]">
          <Star className="text-blue-400" size={16} />
          <span className="font-mono font-bold text-[var(--color-text-main)]">{xp} XP</span>
        </div>
      </div>

      <div className="flex flex-col gap-6 flex-1">
        {levels.map((level, idx) => {
          const levelLessons = lessonsByLevel[level];
          if (levelLessons.length === 0) return null;

          return (
            <div key={level}>
              <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3 border-b border-[var(--color-border)] pb-1">
                Nivel {level}: {levelNames[idx]}
              </h2>
              <div className="flex flex-col gap-1">
                {levelLessons.map(lesson => {
                  const isCompleted = completedLessons.includes(lesson.id);
                  const isCurrent = currentLessonId === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => setCurrentLesson(lesson.id)}
                      className={clsx(
                        "flex items-center gap-3 w-full text-left p-2 rounded-md transition-colors",
                        isCurrent ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)] border border-[var(--color-primary)]/30" : "hover:bg-[var(--color-dark-bg)] text-[var(--color-text-main)] border border-transparent"
                      )}
                    >
                      {isCompleted ? (
                        <CheckCircle size={16} className="text-[var(--color-success)] shrink-0" />
                      ) : (
                        <Circle size={16} className={isCurrent ? "text-[var(--color-primary)] shrink-0" : "text-[var(--color-border)] shrink-0"} />
                      )}
                      <span className="text-sm truncate leading-tight">{lesson.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {badges.length > 0 && (
        <div className="mt-auto pt-4 border-t border-[var(--color-border)]">
          <h3 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Insignias</h3>
          <div className="flex flex-wrap gap-2">
            {badges.map(b => (
              <div key={b.id} className="bg-yellow-500/20 text-yellow-500 p-1.5 rounded-full border border-yellow-500/50" title={b.name}>
                <Trophy size={16} />
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
