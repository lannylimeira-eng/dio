export interface Transaction {
  id: string;
  user_id: string;
  type: 'expense' | 'income';
  amount: number;
  category: string;
  description?: string;
  transaction_date: string;
  created_at: string;
  updated_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  target_amount: number;
  current_amount: number;
  deadline?: string;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface FinancialContext {
  totalExpenses: number;
  totalIncome: number;
  balance: number;
  goals: Goal[];
  recentTransactions: Transaction[];
}

export interface AIAction {
  action: 'create_transaction' | 'create_goal';
  data: {
    type?: 'expense' | 'income';
    amount?: number;
    category?: string;
    description?: string;
    title?: string;
    target_amount?: number;
    deadline?: string | null;
  };
}
