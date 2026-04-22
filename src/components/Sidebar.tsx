import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Database } from 'lucide-react';
import { useMemo } from 'react';

const LEVELS = [1, 2, 3, 4, 5];
const LEVEL_NAMES = ["Fundamentos", "Intermedio", "Avanzado", "Maestro", "Explorador Libre"];

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons } = useStore();

  const lessonsByLevel = useMemo(() => {
    const grouped: Record<number, typeof lessons> = {};
    for (const lesson of lessons) {
      if (!grouped[lesson.level]) grouped[lesson.level] = [];
      grouped[lesson.level].push(lesson);
    }
    return grouped;
  }, []);

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-6">SQL Master</h1>
      </div>

      <div className="flex flex-col gap-6">
        {LEVELS.map((level, idx) => {
          const levelLessons = lessonsByLevel[level] || [];
          if (levelLessons.length === 0) return null;

          return (
            <div key={level}>
              <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
                {level === 5 ? LEVEL_NAMES[idx] : `Nivel ${level}: ${LEVEL_NAMES[idx]}`}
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
                      {lesson.isFreeExplorer ? (
                         <Database size={16} className={isCurrent ? "text-[var(--color-primary)]" : "text-[var(--color-border)]"} />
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
