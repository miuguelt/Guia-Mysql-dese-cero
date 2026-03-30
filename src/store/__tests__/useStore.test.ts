import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from '../useStore';

describe('useStore', () => {
  beforeEach(() => {
    // Reset store before each test
    useStore.setState({
      completedLessons: [],
      currentLevel: 1,
      currentLessonId: 'lvl1-1',
      xp: 0,
      badges: []
    });
  });

  it('should complete lesson and add XP', () => {
    const { completeLesson } = useStore.getState();
    completeLesson('lvl1-1');

    const state = useStore.getState();
    expect(state.completedLessons).toContain('lvl1-1');
    expect(state.xp).toBe(100);
  });

  it('should not add XP if lesson is already completed', () => {
    const { completeLesson } = useStore.getState();
    completeLesson('lvl1-1');
    completeLesson('lvl1-1');

    const state = useStore.getState();
    expect(state.completedLessons).toHaveLength(1);
    expect(state.xp).toBe(100);
  });

  it('should set current lesson', () => {
    const { setCurrentLesson } = useStore.getState();
    setCurrentLesson('lvl1-2');

    const state = useStore.getState();
    expect(state.currentLessonId).toBe('lvl1-2');
  });

  it('should set level', () => {
    const { setLevel } = useStore.getState();
    setLevel(2);

    const state = useStore.getState();
    expect(state.currentLevel).toBe(2);
  });

  it('should award badge', () => {
    const { awardBadge } = useStore.getState();
    awardBadge('sql_master');

    const state = useStore.getState();
    expect(state.badges).toContain('sql_master');
  });

  it('should not award duplicate badges', () => {
    const { awardBadge } = useStore.getState();
    awardBadge('sql_master');
    awardBadge('sql_master');

    const state = useStore.getState();
    expect(state.badges).toHaveLength(1);
  });
});
