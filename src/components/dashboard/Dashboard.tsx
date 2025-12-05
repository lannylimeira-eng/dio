import { Wallet, TrendingUp, TrendingDown, Target } from 'lucide-react';
import { useFinancialData } from '@/hooks/useFinancialData';
import { SummaryCard } from './SummaryCard';
import { GoalCard } from './GoalCard';
import { TransactionItem } from './TransactionItem';
import { ExpensesByCategoryChart } from './ExpensesByCategoryChart';
import { Skeleton } from '@/components/ui/skeleton';

export function Dashboard() {
  const { transactions, goals, totalExpenses, totalIncome, balance, loading } = useFinancialData();

  if (loading) {
    return (
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 overflow-y-auto">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <SummaryCard
          title="Saldo do Mês"
          value={`R$ ${balance.toFixed(2)}`}
          icon={Wallet}
          variant={balance >= 0 ? 'income' : 'expense'}
        />
        <SummaryCard
          title="Receitas"
          value={`R$ ${totalIncome.toFixed(2)}`}
          icon={TrendingUp}
          variant="income"
        />
        <SummaryCard
          title="Despesas"
          value={`R$ ${totalExpenses.toFixed(2)}`}
          icon={TrendingDown}
          variant="expense"
        />
        <SummaryCard
          title="Metas"
          value={goals.length.toString()}
          icon={Target}
          subtitle="em andamento"
        />
      </div>

      {/* Expenses by Category Chart */}
      <ExpensesByCategoryChart transactions={transactions} />

      {/* Goals */}
      {goals.length > 0 && (
        <div>
          <h3 className="font-display font-semibold text-foreground mb-3">
            Suas Metas
          </h3>
          <div className="space-y-3">
            {goals.slice(0, 3).map((goal) => (
              <GoalCard key={goal.id} goal={goal} />
            ))}
          </div>
        </div>
      )}

      {/* Recent Transactions */}
      <div>
        <h3 className="font-display font-semibold text-foreground mb-3">
          Transações Recentes
        </h3>
        {transactions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              Nenhuma transação ainda.
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Use o chat para registrar gastos e receitas!
            </p>
          </div>
        ) : (
          <div className="bg-card rounded-2xl border border-border/50 divide-y divide-border/50">
            {transactions.slice(0, 5).map((transaction) => (
              <div key={transaction.id} className="px-4">
                <TransactionItem transaction={transaction} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
