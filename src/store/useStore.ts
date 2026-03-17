import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  xp: number;
  badges: string[];
  completeLesson: (lessonId: string) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  addXp: (amount: number) => void;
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
      completeLesson: (lessonId) =>
        set((state) => ({
          completedLessons: state.completedLessons.includes(lessonId)
            ? state.completedLessons
            : [...state.completedLessons, lessonId],
        })),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId }),
      setLevel: (level) => set({ currentLevel: level }),
      addXp: (amount) => set((state) => ({ xp: state.xp + amount })),
      awardBadge: (badgeId) => set((state) => ({
        badges: state.badges.includes(badgeId) ? state.badges : [...state.badges, badgeId]
      })),
    }),
    {
      name: 'sql-master-storage',
    }
  )
);
