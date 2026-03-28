import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Database } from 'sql.js';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  xp: number;
  badges: string[];
  db: Database | null;
  completeLesson: (lessonId: string, xpGained?: number) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  addBadge: (badgeId: string) => void;
  setDb: (db: Database | null) => void;
}

export const useStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedLessons: [],
      currentLevel: 1,
      currentLessonId: 'lvl1-1',
      xp: 0,
      badges: [],
      db: null,
      completeLesson: (lessonId, xpGained = 100) =>
        set((state) => {
          if (state.completedLessons.includes(lessonId)) {
            return state;
          }
          return {
            completedLessons: [...state.completedLessons, lessonId],
            xp: state.xp + xpGained,
          };
        }),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId }),
      setLevel: (level) => set({ currentLevel: level }),
      addBadge: (badgeId) =>
        set((state) => ({
          badges: state.badges.includes(badgeId)
            ? state.badges
            : [...state.badges, badgeId],
        })),
      setDb: (db) => set({ db }),
    }),
    {
      name: 'sql-master-storage',
      partialize: (state) => ({
        completedLessons: state.completedLessons,
        currentLevel: state.currentLevel,
        currentLessonId: state.currentLessonId,
        xp: state.xp,
        badges: state.badges,
      }), // No persistimos 'db' porque es una instancia en memoria
    }
  )
);
