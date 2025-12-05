import { cn } from '@/lib/utils';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import type { Transaction } from '@/lib/types';

interface TransactionItemProps {
  transaction: Transaction;
}

const categoryIcons: Record<string, string> = {
  alimentação: '🍔',
  transporte: '🚗',
  lazer: '🎮',
  saúde: '💊',
  moradia: '🏠',
  educação: '📚',
  vestuário: '👕',
  outros: '📦',
  salário: '💰',
  freelance: '💼',
  investimentos: '📈',
};

export function TransactionItem({ transaction }: TransactionItemProps) {
  const isExpense = transaction.type === 'expense';
  const icon = categoryIcons[transaction.category.toLowerCase()] || '📦';

  return (
    <div className="flex items-center gap-3 py-3">
      <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-lg">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-foreground truncate capitalize">
          {transaction.category}
        </p>
        {transaction.description && (
          <p className="text-xs text-muted-foreground truncate">
            {transaction.description}
          </p>
        )}
      </div>
      <div className="flex items-center gap-1">
        {isExpense ? (
          <ArrowDownRight className="w-4 h-4 text-expense" />
        ) : (
          <ArrowUpRight className="w-4 h-4 text-income" />
        )}
        <span
          className={cn(
            'font-semibold',
            isExpense ? 'text-expense' : 'text-income'
          )}
        >
          {isExpense ? '-' : '+'}R$ {Number(transaction.amount).toFixed(2)}
        </span>
      </div>
    </div>
  );
}
