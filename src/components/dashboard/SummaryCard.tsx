import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface SummaryCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  variant?: 'default' | 'income' | 'expense';
  subtitle?: string;
}

export function SummaryCard({ title, value, icon: Icon, variant = 'default', subtitle }: SummaryCardProps) {
  return (
    <div className="bg-card rounded-2xl p-4 shadow-md border border-border/50">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p
            className={cn(
              'text-2xl font-display font-bold mt-1',
              variant === 'income' && 'text-income',
              variant === 'expense' && 'text-expense',
              variant === 'default' && 'text-foreground'
            )}
          >
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
        <div
          className={cn(
            'w-10 h-10 rounded-xl flex items-center justify-center',
            variant === 'income' && 'bg-income/10 text-income',
            variant === 'expense' && 'bg-expense/10 text-expense',
            variant === 'default' && 'bg-primary/10 text-primary'
          )}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
