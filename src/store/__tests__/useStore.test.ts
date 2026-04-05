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

  it('completes a lesson and prevents duplicates', () => {
    const { completeLesson } = useStore.getState();

    completeLesson('lvl1-1');
    expect(useStore.getState().completedLessons).toContain('lvl1-1');

    // Should not add duplicate
    completeLesson('lvl1-1');
    expect(useStore.getState().completedLessons).toEqual(['lvl1-1']);
  });

  it('sets current lesson', () => {
    const { setCurrentLesson } = useStore.getState();
    setCurrentLesson('lvl2-1');
    expect(useStore.getState().currentLessonId).toBe('lvl2-1');
  });

  it('sets level', () => {
    const { setLevel } = useStore.getState();
    setLevel(3);
    expect(useStore.getState().currentLevel).toBe(3);
  });

  it('adds xp', () => {
    const { addXp } = useStore.getState();
    addXp(50);
    expect(useStore.getState().xp).toBe(50);
    addXp(25);
    expect(useStore.getState().xp).toBe(75);
  });

  it('awards badge and prevents duplicates', () => {
    const { awardBadge } = useStore.getState();
    const badge = { id: 'first_query', name: 'First Query', description: 'Wrote your first query' };

    awardBadge(badge);
    expect(useStore.getState().badges).toContainEqual(badge);

    // Should not add duplicate
    awardBadge(badge);
    expect(useStore.getState().badges).toEqual([badge]);
  });
});