import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Award, ShieldCheck } from 'lucide-react';
import { useStore } from '../store/useStore';
import { lessons } from '../data/levels';

export function Badges() {
  const { completedLessons } = useStore();
  const completedCount = completedLessons.length;

  const badges = [
    { id: 'novice', name: 'Novato', icon: Star, required: 1, color: 'text-gray-400', bg: 'bg-gray-400/20' },
    { id: 'apprentice', name: 'Aprendiz', icon: ShieldCheck, required: 5, color: 'text-green-500', bg: 'bg-green-500/20' },
    { id: 'developer', name: 'Desarrollador', icon: Award, required: 10, color: 'text-blue-500', bg: 'bg-blue-500/20' },
    { id: 'master', name: 'Maestro SQL', icon: Trophy, required: 14, color: 'text-yellow-500', bg: 'bg-yellow-500/20' },
  ];

  return (
    <div className="bg-[var(--color-dark-panel)] border border-[var(--color-border)] rounded-lg p-6 mb-6">
      <h3 className="text-xl font-bold text-[var(--color-primary)] mb-4 flex items-center gap-2">
        <Award size={24} /> Logros y Medallas
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {badges.map((badge) => {
          const isUnlocked = completedCount >= badge.required;
          const Icon = badge.icon;

          return (
            <motion.div
              key={badge.id}
              initial={false}
              animate={{ scale: isUnlocked ? 1 : 0.9, opacity: isUnlocked ? 1 : 0.5 }}
              className={`flex flex-col items-center p-4 rounded-lg border ${isUnlocked ? 'border-[var(--color-border)] ' + badge.bg : 'border-dashed border-[var(--color-border)] bg-[var(--color-dark-bg)]'} transition-all`}
            >
              <Icon size={40} className={`mb-3 ${isUnlocked ? badge.color : 'text-gray-600 grayscale'}`} />
              <span className={`text-sm font-semibold text-center ${isUnlocked ? 'text-[var(--color-text-main)]' : 'text-gray-500'}`}>
                {badge.name}
              </span>
              <span className="text-xs text-gray-500 mt-1">{badge.required} lecciones</span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
