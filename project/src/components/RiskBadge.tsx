import { ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react';
import { RiskLabel } from '../types';

interface RiskBadgeProps {
  label: RiskLabel;
  size?: 'sm' | 'md' | 'lg';
}

const config: Record<RiskLabel, { icon: React.ElementType; bg: string; text: string; border: string; dot: string }> = {
  Safe: {
    icon: ShieldCheck,
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },
  Suspicious: {
    icon: ShieldAlert,
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  Phishing: {
    icon: ShieldX,
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
    dot: 'bg-red-500',
  },
};

export default function RiskBadge({ label, size = 'md' }: RiskBadgeProps) {
  const c = config[label];
  const Icon = c.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-sm px-3 py-1 gap-1.5',
    lg: 'text-base px-4 py-2 gap-2',
  };

  const iconSize = { sm: 12, md: 14, lg: 18 };

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full border ${c.bg} ${c.text} ${c.border} ${sizeClasses[size]}`}
    >
      <Icon size={iconSize[size]} />
      {label}
    </span>
  );
}
