import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Sidebar } from '../Sidebar';

// Mock Zustand store
const mockSetCurrentLesson = vi.fn();
vi.mock('../../store/useStore', () => ({
  useStore: () => ({
    currentLessonId: 'lvl1-1',
    setCurrentLesson: mockSetCurrentLesson,
    completedLessons: ['lvl1-1']
  })
}));

// Mock Lucide icons
vi.mock('lucide-react', () => ({
  CheckCircle: () => <div data-testid="check-circle-icon" />,
  Circle: () => <div data-testid="circle-icon" />
}));

describe('Sidebar Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders correctly with all levels', () => {
    render(<Sidebar />);
    expect(screen.getByText('SQL Master')).toBeDefined();
    expect(screen.getByText(/Nivel 1: Fundamentos/i)).toBeDefined();
    expect(screen.getByText(/Nivel 5: Explorador Libre/i)).toBeDefined();
  });

  it('highlights the current lesson and completed lessons', () => {
    render(<Sidebar />);

    // We mocked currentLessonId as 'lvl1-1' and completed as 'lvl1-1'
    const completedIcons = screen.getAllByTestId('check-circle-icon');
    expect(completedIcons.length).toBeGreaterThan(0);

    // Check if the current lesson has primary styling
    const firstLessonButton = screen.getByText('1. ¿Qué es una Base de Datos?').closest('button');
    expect(firstLessonButton?.className).toContain('text-[var(--color-primary)]');
  });

  it('calls setCurrentLesson when a lesson is clicked', () => {
    render(<Sidebar />);
    const button = screen.getByText('2. Filtrando datos (WHERE)');
    fireEvent.click(button);
    expect(mockSetCurrentLesson).toHaveBeenCalledWith('lvl1-2');
  });
});
