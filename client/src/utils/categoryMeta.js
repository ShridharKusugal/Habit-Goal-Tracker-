import {
  HeartPulse,
  Dumbbell,
  Code,
  BookOpen,
  Brain,
  Wallet,
  Layers,
} from 'lucide-react';

export const CATEGORY_CONFIG = {
  Health: {
    icon: HeartPulse,
    color: '#16A36A',
    bg: '#EAF8F1',
  },
  Fitness: {
    icon: Dumbbell,
    color: '#6246EA',
    bg: '#F0EDFF',
  },
  Productivity: {
    icon: Code,
    color: '#3B6BE5',
    bg: '#EDF3FE',
  },
  Learning: {
    icon: BookOpen,
    color: '#D9822B',
    bg: '#FDF5E7',
  },
  Mindfulness: {
    icon: Brain,
    color: '#9353D3',
    bg: '#F5EEFD',
  },
  Finance: {
    icon: Wallet,
    color: '#0D9488',
    bg: '#E9F8F6',
  },
  Lifestyle: {
    icon: Layers,
    color: '#73798B',
    bg: '#F2F4FA',
  },
  General: {
    icon: Layers,
    color: '#73798B',
    bg: '#F2F4FA',
  },
};

export function getCategoryVisual(category) {
  return CATEGORY_CONFIG[category] || CATEGORY_CONFIG.General;
}
