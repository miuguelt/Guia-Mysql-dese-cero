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
      db: null
    });
  });

  it('should initialize with default state', () => {
    const state = useStore.getState();
    expect(state.completedLessons).toEqual([]);
    expect(state.currentLevel).toBe(1);
    expect(state.currentLessonId).toBe('lvl1-1');
    expect(state.xp).toBe(0);
    expect(state.badges).toEqual([]);
    expect(state.db).toBeNull();
  });

  it('should prevent duplicate lesson IDs in completedLessons', () => {
    useStore.getState().completeLesson('lvl1-1');
    expect(useStore.getState().completedLessons).toEqual(['lvl1-1']);

    useStore.getState().completeLesson('lvl1-1');
    expect(useStore.getState().completedLessons).toEqual(['lvl1-1']);

    useStore.getState().completeLesson('lvl1-2');
    expect(useStore.getState().completedLessons).toEqual(['lvl1-1', 'lvl1-2']);
  });

  it('should update currentLessonId', () => {
    useStore.getState().setCurrentLesson('lvl1-2');
    expect(useStore.getState().currentLessonId).toBe('lvl1-2');
  });

  it('should update level', () => {
    useStore.getState().setLevel(2);
    expect(useStore.getState().currentLevel).toBe(2);
  });

  it('should add XP', () => {
    useStore.getState().addXp(100);
    expect(useStore.getState().xp).toBe(100);

    useStore.getState().addXp(50);
    expect(useStore.getState().xp).toBe(150);
  });

  it('should award badge and prevent duplicates', () => {
    const badge = { id: 'badge1', name: 'Badge 1', description: 'Desc 1', icon: 'icon1' };

    useStore.getState().awardBadge(badge);
    expect(useStore.getState().badges).toEqual([badge]);

    useStore.getState().awardBadge(badge);
    expect(useStore.getState().badges).toEqual([badge]);

    const badge2 = { id: 'badge2', name: 'Badge 2', description: 'Desc 2', icon: 'icon2' };
    useStore.getState().awardBadge(badge2);
    expect(useStore.getState().badges).toEqual([badge, badge2]);
  });
});
