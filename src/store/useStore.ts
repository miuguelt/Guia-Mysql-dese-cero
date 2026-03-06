import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  isExplorerMode: boolean;
  completeLesson: (lessonId: string) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  setExplorerMode: (isExplorer: boolean) => void;
}

export const useStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedLessons: [],
      currentLevel: 1,
      currentLessonId: 'lvl1-1',
      isExplorerMode: false,
      completeLesson: (lessonId) =>
        set((state) => ({
          completedLessons: state.completedLessons.includes(lessonId)
            ? state.completedLessons
            : [...state.completedLessons, lessonId],
        })),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId, isExplorerMode: false }),
      setLevel: (level) => set({ currentLevel: level }),
      setExplorerMode: (isExplorer) => set({ isExplorerMode: isExplorer }),
    }),
    {
      name: 'sql-master-storage',
    }
  )
);
