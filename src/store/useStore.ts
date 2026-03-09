import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  xp: number;
  badges: string[];
  completeLesson: (lessonId: string, earnedXp: number, badge?: string) => void;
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
      completeLesson: (lessonId, earnedXp, badge) =>
        set((state) => {
          if (state.completedLessons.includes(lessonId)) {
            return state;
          }
          return {
            completedLessons: [...state.completedLessons, lessonId],
            xp: state.xp + earnedXp,
            badges: badge && !state.badges.includes(badge) ? [...state.badges, badge] : state.badges,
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
