import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AppMode = 'learning' | 'explorer';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  xp: number;
  badges: string[];
  mode: AppMode;
  completeLesson: (lessonId: string) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  addXp: (amount: number) => void;
  addBadge: (badge: string) => void;
  setMode: (mode: AppMode) => void;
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
            return { completedLessons: state.completedLessons };
          }

          const newCompletedLessons = [...state.completedLessons, lessonId];
          const newXp = state.xp + 10; // Award 10 XP for completing a lesson
          let newBadges = [...state.badges];

          // Example badge logic based on number of completed lessons
          if (newCompletedLessons.length === 1 && !newBadges.includes('First Query')) {
            newBadges.push('First Query');
          } else if (newCompletedLessons.length === 5 && !newBadges.includes('SQL Novice')) {
            newBadges.push('SQL Novice');
          }

          return {
            completedLessons: newCompletedLessons,
            xp: newXp,
            badges: newBadges
          };
        }),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId, mode: 'learning' }),
      setLevel: (level) => set({ currentLevel: level }),
      addXp: (amount) => set((state) => ({ xp: state.xp + amount })),
      addBadge: (badge) => set((state) => ({ badges: state.badges.includes(badge) ? state.badges : [...state.badges, badge] })),
      setMode: (mode) => set({ mode }),
    }),
    {
      name: 'sql-master-storage',
    }
  )
);
