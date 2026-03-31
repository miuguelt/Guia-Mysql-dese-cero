import { useStore } from '../store/useStore';
import { Award, Shield, Star, Zap } from 'lucide-react';
import clsx from 'clsx';

export const AVAILABLE_BADGES = [
  { id: 'first_query', name: 'Primeros Pasos', description: 'Has ejecutado tu primera consulta.', icon: Zap, color: 'text-yellow-400' },
  { id: 'join_master', name: 'Maestro de las Uniones', description: 'Completaste todos los retos de JOIN.', icon: Award, color: 'text-blue-400' },
  { id: 'group_guru', name: 'Gurú de Grupos', description: 'Dominaste GROUP BY.', icon: Star, color: 'text-purple-400' },
  { id: 'sql_knight', name: 'Caballero SQL', description: 'Completaste el Nivel 2.', icon: Shield, color: 'text-green-400' },
];

export function Badges() {
  const { badges } = useStore();

  if (badges.length === 0) {
    return (
      <div className="text-xs text-[var(--color-text-muted)] p-2 bg-[var(--color-dark-bg)] rounded-md text-center italic">
        Aún no has ganado insignias. ¡Sigue aprendiendo!
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {AVAILABLE_BADGES.filter(b => badges.includes(b.id)).map((badge) => {
        const Icon = badge.icon;
        return (
          <div
            key={badge.id}
            title={`${badge.name}: ${badge.description}`}
            className="flex items-center justify-center p-2 rounded-full bg-[var(--color-dark-bg)] border border-[var(--color-border)] hover:border-[var(--color-primary)] transition-colors shadow-sm cursor-help"
          >
            <Icon size={16} className={clsx("shrink-0", badge.color)} />
          </div>
        );
      })}
    </div>
  );
}
