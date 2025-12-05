import { Target } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import type { Goal } from '@/lib/types';

interface GoalCardProps {
  goal: Goal;
}

export function GoalCard({ goal }: GoalCardProps) {
  const progress = (Number(goal.current_amount) / Number(goal.target_amount)) * 100;
  const remaining = Number(goal.target_amount) - Number(goal.current_amount);

  return (
    <div className="bg-card rounded-xl p-4 shadow-sm border border-border/50">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg gradient-warm flex items-center justify-center flex-shrink-0">
          <Target className="w-4 h-4 text-accent-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-foreground truncate">{goal.title}</h4>
          <div className="mt-2">
            <Progress value={progress} className="h-2" />
          </div>
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-muted-foreground">
              R$ {Number(goal.current_amount).toFixed(2)}
            </span>
            <span className="text-xs font-medium text-primary">
              R$ {Number(goal.target_amount).toFixed(2)}
            </span>
          </div>
          {remaining > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              Faltam R$ {remaining.toFixed(2)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
