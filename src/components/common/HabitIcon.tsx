import React from 'react';
import {
  Activity,
  BookOpen,
  Coffee,
  Droplets,
  Dumbbell,
  Heart,
  Languages,
  Laptop,
  Leaf,
  Moon,
  PenLine,
  Phone,
  PiggyBank,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import type { HabitIconName } from '../../types';

export const HabitIcon: React.FC<{
  name: HabitIconName;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}> = ({ name, size = 16, className, style }) => {
  const props = { size, className, style, strokeWidth: 1.9 };
  switch (name) {
    case 'droplets':
      return <Droplets {...props} />;
    case 'dumbbell':
      return <Dumbbell {...props} />;
    case 'moon':
      return <Moon {...props} />;
    case 'wind':
      return <Wind {...props} />;
    case 'book':
      return <BookOpen {...props} />;
    case 'laptop':
      return <Laptop {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
    case 'piggy':
      return <PiggyBank {...props} />;
    case 'phone':
      return <Phone {...props} />;
    case 'activity':
      return <Activity {...props} />;
    case 'pen':
      return <PenLine {...props} />;
    case 'languages':
      return <Languages {...props} />;
    case 'sun':
      return <Sun {...props} />;
    case 'heart':
      return <Heart {...props} />;
    case 'leaf':
      return <Leaf {...props} />;
    case 'coffee':
      return <Coffee {...props} />;
  }
};
