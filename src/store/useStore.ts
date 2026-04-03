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
          if (state.completedLessons.includes(lessonId)) {
            return state;
          }

          const newCompleted = [...state.completedLessons, lessonId];
          const newXp = state.xp + 100;

          // Lógica simple para medallas basada en completados o XP
          const newBadges = [...state.badges];
          if (newCompleted.length === 1 && !newBadges.includes('Primera Sangre')) {
            newBadges.push('Primera Sangre');
          }
          if (newCompleted.length === 5 && !newBadges.includes('Aprendiz SQL')) {
            newBadges.push('Aprendiz SQL');
          }
          if (newXp >= 1000 && !newBadges.includes('Maestro 1K')) {
            newBadges.push('Maestro 1K');
          }

          return {
            completedLessons: newCompleted,
            xp: newXp,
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
