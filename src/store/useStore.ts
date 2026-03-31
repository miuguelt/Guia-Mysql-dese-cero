import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
}

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  xp: number;
  badges: string[];
  completeLesson: (lessonId: string, earnedXp?: number) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  awardBadge: (badgeId: string) => void;
}

export const useStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedLessons: [],
      currentLevel: 1,
      currentLessonId: 'lvl1-1',
      xp: 0,
      badges: [],
      completeLesson: (lessonId, earnedXp = 50) =>
        set((state) => {
          if (state.completedLessons.includes(lessonId)) {
            return state;
          }
          return {
            completedLessons: [...state.completedLessons, lessonId],
            xp: state.xp + earnedXp,
          };
        }),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId }),
      setLevel: (level) => set({ currentLevel: level }),
      awardBadge: (badgeId) =>
        set((state) => {
          if (state.badges.includes(badgeId)) {
            return state;
          }
          return { badges: [...state.badges, badgeId] };
        }),
    }),
    {
      name: 'sql-master-storage',
      partialize: (state) => ({
        completedLessons: state.completedLessons,
        currentLevel: state.currentLevel,
        currentLessonId: state.currentLessonId,
        xp: state.xp,
        badges: state.badges,
      }),
    }
  )
);
