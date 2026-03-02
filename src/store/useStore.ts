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
          if (state.completedLessons.includes(lessonId)) return state;

          const newCompleted = [...state.completedLessons, lessonId];
          const xpGained = 100;
          const newBadges = [...state.badges];

          // Badge rules
          if (newCompleted.length === 1 && !newBadges.includes('primer-query')) {
            newBadges.push('primer-query');
          }
          if (newCompleted.filter(id => id.startsWith('lvl1')).length === 4 && !newBadges.includes('fundamentos')) {
            newBadges.push('fundamentos');
          }
          if (newCompleted.filter(id => id.startsWith('lvl2')).length === 4 && !newBadges.includes('intermedio')) {
             newBadges.push('intermedio');
          }
          if (newCompleted.filter(id => id.startsWith('lvl3')).length === 3 && !newBadges.includes('avanzado')) {
             newBadges.push('avanzado');
          }
          if (newCompleted.filter(id => id.startsWith('lvl4')).length === 3 && !newBadges.includes('maestro')) {
             newBadges.push('maestro');
          }

          return {
            completedLessons: newCompleted,
            xp: state.xp + xpGained,
            badges: newBadges
          };
        }),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId }),
      setLevel: (level) => set({ currentLevel: level }),
    }),
    {
      name: 'sql-master-storage',
    }
  )
);
