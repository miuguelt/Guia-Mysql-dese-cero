import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';
import clsx from 'clsx';
import { CheckCircle, Circle, Trophy, Star } from 'lucide-react';
import { motion } from 'framer-motion';

interface SidebarProps {
  isFreeMode: boolean;
  setIsFreeMode: (v: boolean) => void;
}

export function Sidebar({ isFreeMode, setIsFreeMode }: SidebarProps) {
  const { currentLessonId, setCurrentLesson, completedLessons, xp } = useStore();

  const levels = [1, 2, 3, 4];
  const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];

  const progress = Math.round((completedLessons.length / lessons.length) * 100) || 0;

  return (
    <aside className="w-64 bg-[var(--color-dark-panel)] border-r border-[var(--color-border)] h-full overflow-y-auto p-4 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-primary)] mb-4">SQL Master</h1>

        {/* Gamification Stats */}
        <div className="bg-[var(--color-dark-bg)] p-3 rounded-lg border border-[var(--color-border)] shadow-sm mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1 text-[var(--color-text-main)] font-bold text-sm">
              <Star size={16} className="text-yellow-500 fill-yellow-500" />
              <span>{xp} XP</span>
            </div>
            <div className="flex items-center gap-1 text-[var(--color-text-main)] font-bold text-sm">
              <Trophy size={16} className="text-blue-400" />
              <span>{progress}%</span>
            </div>
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-[var(--color-border)] rounded-full h-2">
            <motion.div
              className="bg-[var(--color-primary)] h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      </div>

      <div className={clsx("flex flex-col gap-6", isFreeMode && "opacity-50 pointer-events-none")}>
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
                      onClick={() => {
                        setCurrentLesson(lesson.id);
                        if (isFreeMode) setIsFreeMode(false);
                      }}
                      className={clsx(
                        "flex items-center gap-3 w-full text-left p-2 rounded-md transition-colors",
                        isCurrent && !isFreeMode ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)]" : "hover:bg-[var(--color-dark-bg)] text-[var(--color-text-main)]"
                      )}
                    >
                      {isCompleted ? (
                        <CheckCircle size={16} className="text-[var(--color-success)]" />
                      ) : (
                        <Circle size={16} className={isCurrent && !isFreeMode ? "text-[var(--color-primary)]" : "text-[var(--color-border)]"} />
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
