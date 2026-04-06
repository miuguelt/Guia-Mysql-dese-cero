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
  completeLesson: (lessonId: string, earnedXp?: number) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  setDb: (db: Database) => void;
  addBadge: (badge: string) => void;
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
      addBadge: (badge) =>
        set((state) => ({
          badges: state.badges.includes(badge) ? state.badges : [...state.badges, badge],
        })),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId }),
      setLevel: (level) => set({ currentLevel: level }),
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
      }),
    }
  )
);
