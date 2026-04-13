import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressState {
  completedLessons: string[];
  currentLessonId: string;
  completeLesson: (lessonId: string) => void;
  setCurrentLesson: (lessonId: string) => void;
}

export const useStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedLessons: [],
      currentLessonId: 'lvl1-1',
      completeLesson: (lessonId) =>
        set((state) => ({
          completedLessons: state.completedLessons.includes(lessonId)
            ? state.completedLessons
            : [...state.completedLessons, lessonId],
        })),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId }),
    }),
    {
      name: 'sql-master-storage',
    }
  )
);
