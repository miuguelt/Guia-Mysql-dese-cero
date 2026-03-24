import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  xp: number;
  badges: string[];
  completeLesson: (lessonId: string, earnedXp?: number, earnedBadge?: string) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
}

export const useStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedLessons: [],
      currentLevel: 1,
      currentLessonId: 'lvl1-1',
      xp: 0,
      badges: [],
      completeLesson: (lessonId, earnedXp = 10, earnedBadge) =>
        set((state) => {
          if (state.completedLessons.includes(lessonId)) {
            return state;
          }

          const newCompleted = [...state.completedLessons, lessonId];
          const newXp = state.xp + earnedXp;
          const newBadges = earnedBadge && !state.badges.includes(earnedBadge)
            ? [...state.badges, earnedBadge]
            : state.badges;

          return {
            completedLessons: newCompleted,
            xp: newXp,
            badges: newBadges
          };
        }),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId }),
      setLevel: (level) => set({ currentLevel: level }),
    }),
    {
      name: 'sql-master-storage',
    }
  )
);
