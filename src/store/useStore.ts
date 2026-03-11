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
      completeLesson: (lessonId) =>
        set((state) => {
          if (state.completedLessons.includes(lessonId)) {
            return state;
          }
          const newCompleted = [...state.completedLessons, lessonId];
          const newXp = state.xp + 50; // Award 50 XP per lesson completion
          return {
            completedLessons: newCompleted,
            xp: newXp
          };
        }),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId }),
      setLevel: (level) => set({ currentLevel: level }),
      addXp: (amount) => set((state) => ({ xp: state.xp + amount })),
      addBadge: (badge) => set((state) => ({
        badges: state.badges.includes(badge) ? state.badges : [...state.badges, badge]
      })),
    }),
    {
      name: 'sql-master-storage',
    }
  )
);
