import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from '../useStore';

describe('useStore', () => {
  beforeEach(() => {
    // Reset the store before each test
    useStore.setState({
      completedLessons: [],
      currentLevel: 1,
      currentLessonId: 'lvl1-1',
      xp: 0,
      badges: []
    });
  });

  it('should initialize with default values', () => {
    const state = useStore.getState();
    expect(state.completedLessons).toEqual([]);
    expect(state.currentLevel).toBe(1);
    expect(state.currentLessonId).toBe('lvl1-1');
    expect(state.xp).toBe(0);
    expect(state.badges).toEqual([]);
  });

  it('should set current lesson', () => {
    useStore.getState().setCurrentLesson('lvl2-1');
    expect(useStore.getState().currentLessonId).toBe('lvl2-1');
  });

  it('should set level', () => {
    useStore.getState().setLevel(3);
    expect(useStore.getState().currentLevel).toBe(3);
  });

  it('should complete a lesson and add xp', () => {
    useStore.getState().completeLesson('lvl1-1', 100);
    const state = useStore.getState();
    expect(state.completedLessons).toContain('lvl1-1');
    expect(state.xp).toBe(100);
  });

  it('should not add duplicate lessons or extra xp if already completed', () => {
    useStore.getState().completeLesson('lvl1-1', 100);
    useStore.getState().completeLesson('lvl1-1', 100);
    const state = useStore.getState();
    expect(state.completedLessons).toEqual(['lvl1-1']);
    expect(state.xp).toBe(100);
  });

  it('should add a badge', () => {
    useStore.getState().addBadge('sql-master');
    expect(useStore.getState().badges).toContain('sql-master');
  });

  it('should not add duplicate badges', () => {
    useStore.getState().addBadge('sql-master');
    useStore.getState().addBadge('sql-master');
    expect(useStore.getState().badges).toEqual(['sql-master']);
  });
});
