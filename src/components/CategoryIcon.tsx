import React from 'react';
import * as Icons from 'lucide-react';

interface CategoryIconProps {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ name, className = "w-5 h-5", style }) => {
  const IconComponent = (Icons as Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>>)[name] || Icons.Sparkles;
  return <IconComponent className={className} style={style} />;
};

export const AVAILABLE_ICONS = [
  'Sparkles', 'HeartPulse', 'Dumbbell', 'Brain', 'BookOpen', 'Droplets', 
  'Briefcase', 'Wallet', 'Users', 'Target', 'Coffee', 'Zap', 
  'Sun', 'Moon', 'Smile', 'Apple', 'Footprints', 'Flame', 'Music', 'CheckCircle2'
];
