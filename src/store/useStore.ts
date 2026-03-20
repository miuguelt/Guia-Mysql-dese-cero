import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  xp: number;
  badges: string[];
  mode: 'learning' | 'explorer';
  completeLesson: (lessonId: string) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  setMode: (mode: 'learning' | 'explorer') => void;
}

export const useStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedLessons: [],
      currentLevel: 1,
      currentLessonId: 'lvl1-1',
      xp: 0,
      badges: [],
      mode: 'learning',
      completeLesson: (lessonId) =>
        set((state) => {
          if (state.completedLessons.includes(lessonId)) {
            return state;
          }

          const newCompletedLessons = [...state.completedLessons, lessonId];
          const newXp = state.xp + 100;
          let newBadges = [...state.badges];

          // Basic badge logic
          if (newCompletedLessons.length === 1 && !newBadges.includes('first_query')) {
            newBadges.push('first_query');
          }
          if (newCompletedLessons.length >= 5 && !newBadges.includes('beginner')) {
            newBadges.push('beginner');
          }

          return {
            completedLessons: newCompletedLessons,
            xp: newXp,
            badges: newBadges
          };
        }),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId }),
      setLevel: (level) => set({ currentLevel: level }),
      setMode: (mode) => set({ mode }),
    }),
    {
      name: 'sql-master-storage',
    }
  )
);
