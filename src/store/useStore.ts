import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  appMode: 'learning' | 'free_explorer';
  xp: number;
  badges: string[];
  completeLesson: (lessonId: string, earnedXp: number, badge?: string) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  setAppMode: (mode: 'learning' | 'free_explorer') => void;
}

export const useStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedLessons: [],
      currentLevel: 1,
      currentLessonId: 'lvl1-1',
      appMode: 'learning',
      xp: 0,
      badges: [],
      completeLesson: (lessonId, earnedXp, badge) =>
        set((state) => {
          if (state.completedLessons.includes(lessonId)) {
            return state;
          }
          const newCompleted = [...state.completedLessons, lessonId];
          const newXp = state.xp + earnedXp;
          const newBadges = badge && !state.badges.includes(badge)
            ? [...state.badges, badge]
            : state.badges;

          return {
            completedLessons: newCompleted,
            xp: newXp,
            badges: newBadges,
          };
        }),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId, appMode: 'learning' }),
      setLevel: (level) => set({ currentLevel: level }),
      setAppMode: (mode) => set({ appMode: mode }),
    }),
    {
      name: 'sql-master-storage',
    }
  )
);
