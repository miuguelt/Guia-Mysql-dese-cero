import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  xp: number;
  badges: string[];
  isExplorerMode: boolean;
  completeLesson: (lessonId: string, xpGain?: number) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  awardBadge: (badge: string) => void;
  setExplorerMode: (isExplorer: boolean) => void;
}

export const useStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedLessons: [],
      currentLevel: 1,
      currentLessonId: 'lvl1-1',
      xp: 0,
      badges: [],
      isExplorerMode: false,
      completeLesson: (lessonId, xpGain = 100) =>
        set((state) => {
          if (state.completedLessons.includes(lessonId)) {
            return state; // Ya estaba completada
          }
          const newCompleted = [...state.completedLessons, lessonId];
          const newXp = state.xp + xpGain;

          return {
            completedLessons: newCompleted,
            xp: newXp
          };
        }),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId, isExplorerMode: false }),
      setLevel: (level) => set({ currentLevel: level }),
      awardBadge: (badge) => set((state) => ({
        badges: state.badges.includes(badge) ? state.badges : [...state.badges, badge]
      })),
      setExplorerMode: (isExplorer) => set({ isExplorerMode: isExplorer }),
    }),
    {
      name: 'sql-master-storage',
    }
  )
);
