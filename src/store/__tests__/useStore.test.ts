import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from '../useStore';

describe('useStore', () => {
  beforeEach(() => {
    // Reset state before each test
    useStore.setState({
      completedLessons: [],
      currentLevel: 1,
      currentLessonId: 'lvl1-1',
      xp: 0,
      badges: [],
      dbInstance: null,
    });
  });

  it('should initialize with default values', () => {
    const state = useStore.getState();
    expect(state.completedLessons).toEqual([]);
    expect(state.currentLevel).toBe(1);
    expect(state.currentLessonId).toBe('lvl1-1');
    expect(state.xp).toBe(0);
    expect(state.badges).toEqual([]);
    expect(state.dbInstance).toBeNull();
  });

  it('should set current lesson', () => {
    useStore.getState().setCurrentLesson('lvl1-2');
    expect(useStore.getState().currentLessonId).toBe('lvl1-2');
  });

  it('should complete lesson and prevent duplicates', () => {
    useStore.getState().completeLesson('lvl1-1');
    expect(useStore.getState().completedLessons).toEqual(['lvl1-1']);

    useStore.getState().completeLesson('lvl1-1');
    expect(useStore.getState().completedLessons).toEqual(['lvl1-1']);

    useStore.getState().completeLesson('lvl1-2');
    expect(useStore.getState().completedLessons).toEqual(['lvl1-1', 'lvl1-2']);
  });

  it('should set level', () => {
    useStore.getState().setLevel(2);
    expect(useStore.getState().currentLevel).toBe(2);
  });

  it('should add XP', () => {
    useStore.getState().addXp(50);
    expect(useStore.getState().xp).toBe(50);

    useStore.getState().addXp(25);
    expect(useStore.getState().xp).toBe(75);
  });

  it('should add badge and prevent duplicates', () => {
    useStore.getState().addBadge('First Query');
    expect(useStore.getState().badges).toEqual(['First Query']);

    useStore.getState().addBadge('First Query');
    expect(useStore.getState().badges).toEqual(['First Query']);

    useStore.getState().addBadge('Master');
    expect(useStore.getState().badges).toEqual(['First Query', 'Master']);
  });
});
