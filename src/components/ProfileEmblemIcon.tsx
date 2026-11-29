import { Compass, Feather, Leaf, Mountain, Sun, Waves } from 'lucide-react';
import { ProfileEmblem } from '../types/classroom';

interface ProfileEmblemIconProps {
  emblem: ProfileEmblem;
  className?: string;
}

export function ProfileEmblemIcon({ emblem, className = 'h-4 w-4' }: ProfileEmblemIconProps) {
  switch (emblem) {
    case 'leaf':
      return <Leaf className={className} aria-hidden="true" />;
    case 'mountain':
      return <Mountain className={className} aria-hidden="true" />;
    case 'wave':
      return <Waves className={className} aria-hidden="true" />;
    case 'sun':
      return <Sun className={className} aria-hidden="true" />;
    case 'compass':
      return <Compass className={className} aria-hidden="true" />;
    case 'feather':
      return <Feather className={className} aria-hidden="true" />;
    default:
      return <Leaf className={className} aria-hidden="true" />;
  }
}
