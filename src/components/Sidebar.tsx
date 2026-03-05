import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Lock, Database, Code } from 'lucide-react';

export function Sidebar() {
  const { currentLessonId, setCurrentLesson, completedLessons, xp, unlockedLevels, mode, setMode } = useStore();

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];
  const levelColors = [
    "text-green-500", // 🟢 Nivel 1
    "text-blue-500",  // 🔵 Nivel 2
    "text-yellow-500",// 🟡 Nivel 3
    "text-red-500"    // 🔴 Nivel 4
  ];

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full flex flex-col">
      <div className="p-4 border-b border-[var(--color-border)]">
        <h1 className="text-2xl font-bold text-[var(--color-primary)] mb-4 flex items-center gap-2">
          <Database size={24} />
          SQL Master
        </h1>
        <div className="bg-[var(--color-dark-bg)] p-3 rounded-lg border border-[var(--color-border)] mb-4">
          <div className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider mb-1 font-semibold">Progreso Total</div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-[var(--color-primary)]">{xp} XP</span>
            <span className="text-xs text-[var(--color-text-muted)]">{completedLessons.length}/{lessons.length}</span>
          </div>
          <div className="w-full bg-[var(--color-dark-panel)] rounded-full h-2">
            <div
              className="bg-[var(--color-primary)] h-2 rounded-full transition-all duration-500"
              style={{ width: `${(completedLessons.length / lessons.length) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="flex bg-[var(--color-dark-bg)] rounded-lg p-1 border border-[var(--color-border)]">
          <button
            onClick={() => setMode('learning')}
            className={clsx(
              "flex-1 text-xs py-1.5 px-2 rounded-md font-medium transition-colors flex justify-center items-center gap-1",
              mode === 'learning' ? "bg-[var(--color-primary)] text-white shadow-sm" : "text-[var(--color-text-muted)] hover:text-white"
            )}
          >
            Aprender
          </button>
          <button
            onClick={() => setMode('explorer')}
            className={clsx(
              "flex-1 text-xs py-1.5 px-2 rounded-md font-medium transition-colors flex justify-center items-center gap-1",
              mode === 'explorer' ? "bg-[var(--color-primary)] text-white shadow-sm" : "text-[var(--color-text-muted)] hover:text-white"
            )}
          >
            <Code size={14} />
            Libre
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
        {levels.map((level, idx) => {
          const levelLessons = lessons.filter(l => l.level === level);
          if (levelLessons.length === 0) return null;

          const isUnlocked = unlockedLevels.includes(level);

          return (
            <div key={level} className={clsx(!isUnlocked && "opacity-50")}>
              <h2 className="text-sm font-bold uppercase tracking-wider mb-3 flex items-center gap-2 text-[var(--color-text-main)]">
                <span className={levelColors[idx]}>●</span> Nivel {level}: {levelNames[idx]}
              </h2>
              <div className="flex flex-col gap-2">
                {levelLessons.map(lesson => {
                  const isCompleted = completedLessons.includes(lesson.id);
                  const isCurrent = currentLessonId === lesson.id && mode === 'learning';

                  return (
                    <button
                      key={lesson.id}
                      disabled={!isUnlocked}
                      onClick={() => {
                        if (isUnlocked) {
                          setMode('learning');
                          setCurrentLesson(lesson.id);
                        }
                      }}
                      className={clsx(
                        "flex items-center gap-3 w-full text-left p-2 rounded-md transition-colors",
                        !isUnlocked && "cursor-not-allowed",
                        isCurrent ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)] font-medium border border-[var(--color-primary)]/30"
                                  : "hover:bg-[var(--color-dark-bg)] text-[var(--color-text-main)] border border-transparent"
                      )}
                    >
                      {isCompleted ? (
                        <CheckCircle size={16} className="text-[var(--color-success)] shrink-0" />
                      ) : !isUnlocked ? (
                        <Lock size={16} className="text-[var(--color-text-muted)] shrink-0" />
                      ) : (
                        <Circle size={16} className={isCurrent ? "text-[var(--color-primary)] shrink-0" : "text-[var(--color-text-muted)] shrink-0"} />
                      )}
                      <span className="text-sm truncate" title={lesson.title}>{lesson.title}</span>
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
