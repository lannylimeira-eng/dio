import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import type { Transaction, Goal, FinancialContext } from '@/lib/types';

export function useFinancialData() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!user) return;

    setLoading(true);
    
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [transactionsRes, goalsRes] = await Promise.all([
      supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .gte('transaction_date', startOfMonth.toISOString().split('T')[0])
        .order('transaction_date', { ascending: false }),
      supabase
        .from('goals')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_completed', false)
        .order('created_at', { ascending: false }),
    ]);

    if (transactionsRes.data) {
      setTransactions(transactionsRes.data as Transaction[]);
    }
    if (goalsRes.data) {
      setGoals(goalsRes.data as Goal[]);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = totalIncome - totalExpenses;

  const context: FinancialContext = {
    totalExpenses,
    totalIncome,
    balance,
    goals,
    recentTransactions: transactions.slice(0, 5),
  };

  const addTransaction = async (transaction: Omit<Transaction, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    if (!user) return null;

    const { data, error } = await supabase
      .from('transactions')
      .insert({
        ...transaction,
        user_id: user.id,
      })
      .select()
      .single();

    if (data) {
      setTransactions(prev => [data as Transaction, ...prev]);
    }

    return { data, error };
  };

  const addGoal = async (goal: Omit<Goal, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'is_completed' | 'current_amount'>) => {
    if (!user) return null;

    const { data, error } = await supabase
      .from('goals')
      .insert({
        ...goal,
        user_id: user.id,
        current_amount: 0,
        is_completed: false,
      })
      .select()
      .single();

    if (data) {
      setGoals(prev => [data as Goal, ...prev]);
    }

    return { data, error };
  };

  const updateGoal = async (id: string, updates: Partial<Goal>) => {
    const { data, error } = await supabase
      .from('goals')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (data) {
      setGoals(prev => prev.map(g => g.id === id ? data as Goal : g));
    }

    return { data, error };
  };

  return {
    transactions,
    goals,
    totalExpenses,
    totalIncome,
    balance,
    context,
    loading,
    addTransaction,
    addGoal,
    updateGoal,
    refetch: fetchData,
  };
}
