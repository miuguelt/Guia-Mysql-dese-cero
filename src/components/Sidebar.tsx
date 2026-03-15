import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, BookOpen, Compass, Award } from 'lucide-react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons, appMode, setAppMode, xp, badges } = useStore();

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

  const progress = Math.round((completedLessons.length / lessons.length) * 100);

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto flex flex-col">
      <div className="p-4 border-b border-[var(--color-border)]">
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-2">SQL Master</h1>

        {/* Gamification Stats */}
        <div className="bg-[var(--color-dark-bg)] p-3 rounded-md border border-[var(--color-border)] flex flex-col gap-2 mt-4">
          <div className="flex justify-between items-center text-sm">
            <span className="text-[var(--color-text-muted)]">XP</span>
            <span className="font-bold text-[var(--color-primary)]">{xp}</span>
          </div>
          <div className="w-full bg-[var(--color-border)] rounded-full h-2">
            <div className="bg-[var(--color-primary)] h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="text-xs text-right text-[var(--color-text-muted)]">{progress}% Completed</div>
          {badges.length > 0 && (
            <div className="flex gap-1 mt-2 flex-wrap">
              {badges.map(b => (
                <div key={b.id} title={b.description} className="text-[var(--color-success)]">
                   <Award size={16} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-4 flex gap-2 border-b border-[var(--color-border)]">
        <button
          onClick={() => setAppMode('learning')}
          className={clsx(
            "flex-1 py-1.5 flex items-center justify-center gap-2 rounded-md text-sm transition-colors",
            appMode === 'learning' ? "bg-[var(--color-primary)] text-white" : "text-[var(--color-text-muted)] hover:bg-[var(--color-dark-bg)]"
          )}
        >
          <BookOpen size={16} /> Learning
        </button>
        <button
          onClick={() => setAppMode('explorer')}
          className={clsx(
            "flex-1 py-1.5 flex items-center justify-center gap-2 rounded-md text-sm transition-colors",
            appMode === 'explorer' ? "bg-[var(--color-primary)] text-white" : "text-[var(--color-text-muted)] hover:bg-[var(--color-dark-bg)]"
          )}
        >
          <Compass size={16} /> Explorer
        </button>
      </div>

      <div className="flex flex-col gap-6 p-4 flex-1 overflow-y-auto">
        {appMode === 'learning' ? (
        levels.map((level, idx) => {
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
        })
        ) : (
           <div className="text-sm text-[var(--color-text-muted)]">
             <p className="mb-4">Welcome to Explorer Mode!</p>
             <p>Here you have an empty database. You can run any SQL queries you want:</p>
             <ul className="list-disc pl-4 mt-2 space-y-1">
               <li>CREATE TABLE</li>
               <li>INSERT data</li>
               <li>Test complex SELECTs</li>
             </ul>
           </div>
        )}
      </div>
    </aside>
  );
}
