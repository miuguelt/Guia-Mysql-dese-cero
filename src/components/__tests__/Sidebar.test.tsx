import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Sidebar } from '../Sidebar';

const mockUseStore = vi.fn();
vi.mock('../../store/useStore', () => ({
  useStore: () => mockUseStore()
}));

vi.mock('lucide-react', () => ({
  CheckCircle: () => <div data-testid="check-circle" />,
  Circle: () => <div data-testid="circle" />
}));

vi.mock('../../data/levels', () => ({
  lessons: [
    { id: 'l1', level: 1, title: 'Lesson 1' },
    { id: 'l2', level: 2, title: 'Lesson 2' }
  ]
}));

describe('Sidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders levels and lessons correctly', () => {
    mockUseStore.mockReturnValue({
      currentLessonId: 'l1',
      setCurrentLesson: vi.fn(),
      completedLessons: []
    });

    render(<Sidebar />);

    expect(screen.getByText('Nivel 1: Fundamentos')).toBeDefined();
    expect(screen.getByText('Lesson 1')).toBeDefined();
    expect(screen.getByText('Nivel 2: Intermedio')).toBeDefined();
    expect(screen.getByText('Lesson 2')).toBeDefined();
  });

  it('marks completed lessons correctly', () => {
    mockUseStore.mockReturnValue({
      currentLessonId: 'l2',
      setCurrentLesson: vi.fn(),
      completedLessons: ['l1']
    });

    render(<Sidebar />);

    const checks = screen.getAllByTestId('check-circle');
    expect(checks.length).toBe(1);
  });

  it('calls setCurrentLesson on click', () => {
    const setCurrentLesson = vi.fn();
    mockUseStore.mockReturnValue({
      currentLessonId: 'l1',
      setCurrentLesson,
      completedLessons: []
    });

    render(<Sidebar />);

    const button = screen.getByText('Lesson 2').closest('button');
    fireEvent.click(button!);

    expect(setCurrentLesson).toHaveBeenCalledWith('l2');
  });
});
