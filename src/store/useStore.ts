import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  xp: number;
  badges: string[];
  mode: 'learning' | 'explorer';
  completeLesson: (lessonId: string, xpGained?: number, badgeEarned?: string) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  setMode: (mode: 'learning' | 'explorer') => void;
}

export const useStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedLessons: [],
      currentLevel: 1,
      currentLessonId: 'lvl1-1',
      xp: 0,
      badges: [],
      mode: 'learning',
      completeLesson: (lessonId, xpGained = 10, badgeEarned) =>
        set((state) => {
          if (state.completedLessons.includes(lessonId)) {
            return state;
          }
          const nextBadges = badgeEarned && !state.badges.includes(badgeEarned)
            ? [...state.badges, badgeEarned]
            : state.badges;
          return {
            completedLessons: [...state.completedLessons, lessonId],
            xp: state.xp + xpGained,
            badges: nextBadges,
          };
        }),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId }),
      setLevel: (level) => set({ currentLevel: level }),
      setMode: (mode) => set({ mode }),
    }),
    {
      name: 'sql-master-storage',
    }
  )
);
