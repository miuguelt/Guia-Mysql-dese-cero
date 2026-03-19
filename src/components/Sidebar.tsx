import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Terminal, BookOpen, Star, Award, Database } from 'lucide-react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons, mode, setMode, xp, badges } = useStore();

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];
  const totalLessons = lessons.length;
  const progress = Math.round((completedLessons.length / totalLessons) * 100);

  return (
    <aside className="w-72 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full flex flex-col">
      <div className="p-4 border-b border-[var(--color-border)]">
        <h1 className="text-xl font-bold text-[var(--color-primary)] flex items-center gap-2">
          <Database className="w-6 h-6" /> SQL Master
        </h1>
        <div className="mt-4 flex flex-col gap-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[var(--color-text-muted)]">Progreso</span>
            <span className="font-bold">{progress}%</span>
          </div>
          <div className="w-full bg-[var(--color-dark-bg)] rounded-full h-2">
            <div className="bg-[var(--color-primary)] h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="flex justify-between mt-2 text-sm text-[var(--color-text-muted)]">
            <span className="flex items-center gap-1"><Star size={14} className="text-yellow-500" /> {xp} XP</span>
            <span className="flex items-center gap-1"><Award size={14} className="text-purple-500" /> {badges.length} Insignias</span>
          </div>
        </div>
      </div>

      <div className="p-4 flex gap-2 border-b border-[var(--color-border)] bg-[var(--color-dark-bg)]">
        <button
          onClick={() => setMode('learning')}
          className={clsx(
            "flex-1 py-2 px-3 flex items-center justify-center gap-2 rounded-md text-sm font-semibold transition-colors",
            mode === 'learning' ? "bg-[var(--color-primary)] text-white shadow-md" : "hover:bg-[var(--color-dark-panel)] text-[var(--color-text-muted)]"
          )}
        >
          <BookOpen size={16} /> Aprender
        </button>
        <button
          onClick={() => setMode('explorer')}
          className={clsx(
            "flex-1 py-2 px-3 flex items-center justify-center gap-2 rounded-md text-sm font-semibold transition-colors",
            mode === 'explorer' ? "bg-purple-600 text-white shadow-md" : "hover:bg-[var(--color-dark-panel)] text-[var(--color-text-muted)]"
          )}
        >
          <Terminal size={16} /> Libre
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
        {levels.map((level, idx) => {
          const levelLessons = lessons.filter(l => l.level === level);
          if (levelLessons.length === 0) return null;

          return (
            <div key={level}>
              <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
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
