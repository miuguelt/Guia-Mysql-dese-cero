import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Sidebar } from '../Sidebar';

const mockSetCurrentLesson = vi.fn();

vi.mock('../../store/useStore', () => ({
  useStore: () => ({
    currentLessonId: 'lvl1-1',
    setCurrentLesson: mockSetCurrentLesson,
    completedLessons: ['lvl1-1']
  })
}));

vi.mock('lucide-react', () => ({
  CheckCircle: () => <div data-testid="check-circle" />,
  Circle: () => <div data-testid="circle" />
}));

describe('Sidebar', () => {
  it('renders levels and lessons', () => {
    render(<Sidebar />);
    expect(screen.getByText('Nivel 1: Fundamentos')).toBeDefined();
    expect(screen.getByText('1. ¿Qué es una Base de Datos?')).toBeDefined();
  });

  it('calls setCurrentLesson on click', () => {
    render(<Sidebar />);
    const button = screen.getByText('1. ¿Qué es una Base de Datos?').closest('button');
    fireEvent.click(button!);
    expect(mockSetCurrentLesson).toHaveBeenCalledWith('lvl1-1');
  });

  it('shows check circle for completed lessons', () => {
    render(<Sidebar />);
    expect(screen.getByTestId('check-circle')).toBeDefined();
  });
});