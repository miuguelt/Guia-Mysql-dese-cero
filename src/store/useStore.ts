import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  completeLesson: (lessonId: string) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  resetProgress: () => void;
}

export const useStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedLessons: [],
      currentLevel: 1,
      currentLessonId: 'lvl1-1',
      completeLesson: (lessonId) =>
        set((state) => ({
          completedLessons: state.completedLessons.includes(lessonId)
            ? state.completedLessons
            : [...state.completedLessons, lessonId],
        })),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId }),
      setLevel: (level) => set({ currentLevel: level }),
      resetProgress: () => set({ completedLessons: [], currentLevel: 1, currentLessonId: 'lvl1-1' }),
    }),
    {
      name: 'sql-master-storage',
    }
  )
);
