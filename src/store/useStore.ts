import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Database } from 'sql.js';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  xp: number;
  badges: string[];
  dbInstance: Database | null;
  completeLesson: (lessonId: string) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  addXp: (amount: number) => void;
  addBadge: (badge: string) => void;
  setDbInstance: (db: Database | null) => void;
}

export const useStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedLessons: [],
      currentLevel: 1,
      currentLessonId: 'lvl1-1',
      xp: 0,
      badges: [],
      dbInstance: null,
      completeLesson: (lessonId) =>
        set((state) => {
          if (state.completedLessons.includes(lessonId)) {
            return state;
          }
          return {
            completedLessons: [...state.completedLessons, lessonId],
          };
        }),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId }),
      setLevel: (level) => set({ currentLevel: level }),
      addXp: (amount) => set((state) => ({ xp: state.xp + amount })),
      addBadge: (badge) =>
        set((state) => ({
          badges: state.badges.includes(badge) ? state.badges : [...state.badges, badge],
        })),
      setDbInstance: (db) => set({ dbInstance: db }),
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
