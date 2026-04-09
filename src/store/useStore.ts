import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Database } from 'sql.js';
import type { Badge } from '../types';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  xp: number;
  badges: Badge[];
  db: Database | null;
  completeLesson: (lessonId: string) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  addXp: (amount: number) => void;
  awardBadge: (badge: Badge) => void;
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
      completeLesson: (lessonId) =>
        set((state) => ({
          completedLessons: state.completedLessons.includes(lessonId)
            ? state.completedLessons
            : [...state.completedLessons, lessonId],
        })),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId }),
      setLevel: (level) => set({ currentLevel: level }),
      addXp: (amount) => set((state) => ({ xp: state.xp + amount })),
      awardBadge: (badge) =>
        set((state) => ({
          badges: state.badges.some((b) => b.id === badge.id)
            ? state.badges
            : [...state.badges, badge],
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
      }), // Exclude db from persistence
    }
  )
);
