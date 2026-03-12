import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type InteractionMode = 'learning' | 'explorer';

interface ProgressState {
  completedLessons: string[];
  currentLevel: number;
  currentLessonId: string;
  xp: number;
  badges: string[];
  mode: InteractionMode;
  completeLesson: (lessonId: string) => void;
  setCurrentLesson: (lessonId: string) => void;
  setLevel: (level: number) => void;
  addXp: (amount: number) => void;
  addBadge: (badge: string) => void;
  setMode: (mode: InteractionMode) => void;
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
        set((state) => ({
          completedLessons: state.completedLessons.includes(lessonId)
            ? state.completedLessons
            : [...state.completedLessons, lessonId],
        })),
      setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId }),
      setLevel: (level) => set({ currentLevel: level }),
      addXp: (amount) => set((state) => ({ xp: state.xp + amount })),
      addBadge: (badge) =>
        set((state) => ({
          badges: state.badges.includes(badge) ? state.badges : [...state.badges, badge],
        })),
      setMode: (mode) => set({ mode }),
    }),
    {
      name: 'sql-master-storage',
    }
  )
);
