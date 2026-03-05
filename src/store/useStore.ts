import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AppMode = 'learning' | 'explorer';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  xp: number;
  mode: AppMode;
  unlockedLevels: number[];
  completeLesson: (lessonId: string, gainedXp?: number) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  setMode: (mode: AppMode) => void;
}

export const useStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedLessons: [],
      currentLevel: 1,
      currentLessonId: 'lvl1-1',
      xp: 0,
      mode: 'learning',
      unlockedLevels: [1], // Level 1 is unlocked by default
      completeLesson: (lessonId, gainedXp = 100) =>
        set((state) => {
          if (state.completedLessons.includes(lessonId)) {
            return state;
          }
          const newCompleted = [...state.completedLessons, lessonId];
          const newXp = state.xp + gainedXp;

          // Simple logic to unlock levels based on XP or completed lessons count
          // Let's unlock Level 2 at 200XP, Level 3 at 500XP, Level 4 at 1000XP
          const newUnlocked = [...state.unlockedLevels];
          if (newXp >= 200 && !newUnlocked.includes(2)) newUnlocked.push(2);
          if (newXp >= 500 && !newUnlocked.includes(3)) newUnlocked.push(3);
          if (newXp >= 1000 && !newUnlocked.includes(4)) newUnlocked.push(4);

          return {
            completedLessons: newCompleted,
            xp: newXp,
            unlockedLevels: newUnlocked,
          };
        }),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId, mode: 'learning' }),
      setLevel: (level) => set({ currentLevel: level }),
      setMode: (mode) => set({ mode }),
    }),
    {
      name: 'sql-master-storage',
    }
  )
);
