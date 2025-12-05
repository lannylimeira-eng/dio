import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { ChatContainer } from '@/components/chat/ChatContainer';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { MessageSquare, LayoutDashboard, LogOut, Loader2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

type Tab = 'chat' | 'dashboard';

export default function Index() {
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('chat');

  useEffect(() => {
    if (!user && !loading) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 shadow-glow animate-pulse-soft">
            <Sparkles className="w-8 h-8 text-primary-foreground" />
          </div>
          <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-sm">
            <Sparkles className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display font-bold text-foreground">Finny</h1>
            <p className="text-xs text-muted-foreground">Assistente Financeiro</p>
          </div>
        </div>
        <button
          onClick={signOut}
          className="p-2 text-muted-foreground hover:text-foreground transition-colors"
          title="Sair"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-hidden">
        {activeTab === 'chat' ? <ChatContainer /> : <Dashboard />}
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-card border-t border-border px-4 py-2 safe-area-pb">
        <div className="flex justify-around max-w-md mx-auto">
          <button
            onClick={() => setActiveTab('chat')}
            className={cn(
              'flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all',
              activeTab === 'chat'
                ? 'text-primary bg-primary/10'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <MessageSquare className="w-5 h-5" />
            <span className="text-xs font-medium">Chat</span>
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={cn(
              'flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all',
              activeTab === 'dashboard'
                ? 'text-primary bg-primary/10'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-xs font-medium">Resumo</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
