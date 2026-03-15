import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { type AppMode, type Badge } from '../types';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  appMode: AppMode;
  xp: number;
  badges: Badge[];
  completeLesson: (lessonId: string, earnedXp?: number) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  setAppMode: (mode: AppMode) => void;
  addBadge: (badge: Badge) => void;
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
      setAppMode: (mode) => set({ appMode: mode }),
      addBadge: (badge) =>
        set((state) => {
          if (state.badges.some((b) => b.id === badge.id)) {
            return state;
          }
          return { badges: [...state.badges, badge] };
        }),
    }),
    {
      name: 'sql-master-storage',
    }
  )
);
