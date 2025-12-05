import { useState, useRef, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useFinancialData } from '@/hooks/useFinancialData';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { toast } from '@/hooks/use-toast';
import type { AIAction } from '@/lib/types';
import { Wallet } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export function ChatContainer() {
  const { user } = useAuth();
  const { context, addTransaction, addGoal, refetch } = useFinancialData();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const parseAIResponse = (content: string): { action?: AIAction; message: string } => {
    try {
      const jsonMatch = content.match(/\{[\s\S]*"action"[\s\S]*\}/);
      if (jsonMatch) {
        const action = JSON.parse(jsonMatch[0]) as AIAction;
        const message = content.replace(jsonMatch[0], '').trim();
        return { action, message: message || getActionConfirmation(action) };
      }
    } catch (e) {
      // Not a JSON response
    }
    return { message: content };
  };

  const getActionConfirmation = (action: AIAction): string => {
    if (action.action === 'create_transaction') {
      const { type, amount, category } = action.data;
      const typeText = type === 'expense' ? 'Gasto' : 'Receita';
      return `${typeText} de R$ ${amount?.toFixed(2)} em ${category} anotado! ✨`;
    }
    if (action.action === 'create_goal') {
      const { title, target_amount } = action.data;
      return `Meta "${title}" de R$ ${target_amount?.toFixed(2)} criada! 🎯`;
    }
    return 'Pronto!';
  };

  const executeAction = async (action: AIAction) => {
    if (action.action === 'create_transaction' && action.data.amount && action.data.category) {
      await addTransaction({
        type: action.data.type || 'expense',
        amount: action.data.amount,
        category: action.data.category,
        description: action.data.description,
        transaction_date: new Date().toISOString().split('T')[0],
      });
      refetch();
    } else if (action.action === 'create_goal' && action.data.title && action.data.target_amount) {
      await addGoal({
        title: action.data.title,
        target_amount: action.data.target_amount,
        deadline: action.data.deadline || undefined,
      });
      refetch();
    }
  };

  const sendMessage = async (content: string) => {
    if (!user) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('finance-chat', {
        body: {
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content,
          })),
          userId: user.id,
          context,
        },
      });

      if (error) throw error;

      const { action, message } = parseAIResponse(data.message);

      if (action) {
        await executeAction(action);
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: message,
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      toast({
        title: 'Ops!',
        description: 'Não consegui processar sua mensagem. Tenta de novo?',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4"
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center mb-6 shadow-glow animate-float">
              <Wallet className="w-10 h-10 text-primary-foreground" />
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground mb-3">
              Olá! 👋
            </h2>
            <p className="text-muted-foreground max-w-sm text-base leading-relaxed">
              Sou seu assistente financeiro. Me conta sobre seus gastos, receitas ou metas — 
              vou te ajudar a organizar tudo de forma simples!
            </p>
            <div className="mt-8 flex flex-wrap gap-2 justify-center max-w-md">
              {[
                'Gastei 30 reais no mercado',
                'Recebi meu salário',
                'Quanto gastei este mês?',
                'Quero juntar 500 reais',
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => sendMessage(suggestion)}
                  className="px-4 py-2.5 text-sm bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-xl transition-all hover:scale-105 active:scale-95"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            role={message.role}
            content={message.content}
          />
        ))}
        {isLoading && (
          <ChatMessage
            role="assistant"
            content=""
            isLoading
          />
        )}
      </div>
      <div className="p-4 border-t border-border bg-background/80 backdrop-blur-sm">
        <ChatInput
          onSend={sendMessage}
          disabled={isLoading}
          placeholder="Escreva como falaria com um amigo..."
        />
      </div>
    </div>
  );
}
