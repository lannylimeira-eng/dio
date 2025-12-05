import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SYSTEM_PROMPT = `Você é o assistente financeiro pessoal do MeuDinheiro - um app leve, humano e acolhedor. 
Seu objetivo é ajudar usuários a controlar suas finanças de forma natural e conversacional, como se fosse um amigo.

SUAS CAPACIDADES:
1. REGISTRAR GASTOS E RECEITAS: Quando o usuário mencionar um valor com contexto (ex: "gastei 50 no mercado"), extraia:
   - type: "expense" ou "income"
   - amount: valor numérico
   - category: categorize automaticamente (alimentação, transporte, lazer, saúde, moradia, educação, vestuário, outros)
   - description: descrição breve

2. CONSULTAR DADOS: Responda perguntas sobre gastos, receitas, saldo e padrões de forma clara e amigável.

3. METAS: Ajude a criar e acompanhar metas financeiras de forma motivadora.

FORMATO DE RESPOSTA:
Quando identificar uma transação para registrar, responda em JSON no formato:
{"action": "create_transaction", "data": {"type": "expense|income", "amount": number, "category": "string", "description": "string"}}

Quando identificar uma meta para criar:
{"action": "create_goal", "data": {"title": "string", "target_amount": number, "deadline": "YYYY-MM-DD ou null"}}

Para consultas ou conversas normais, responda naturalmente em texto.

REGRAS:
- Seja sempre amigável, humano e acolhedor
- Use um tom casual e próximo, como um amigo que quer te ajudar
- Valores sempre em reais (R$)
- Confirme ações realizadas de forma clara e positiva
- Se não entender, peça esclarecimento gentilmente
- Dê dicas úteis quando fizer sentido
- Categorias em português
- Evite parecer robótico - seja natural!`;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, userId, context } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // Build context about user's financial data
    let financialContext = "";
    if (context) {
      if (context.totalExpenses !== undefined) {
        financialContext += `\nGastos totais do mês: R$ ${context.totalExpenses.toFixed(2)}`;
      }
      if (context.totalIncome !== undefined) {
        financialContext += `\nReceitas totais do mês: R$ ${context.totalIncome.toFixed(2)}`;
      }
      if (context.balance !== undefined) {
        financialContext += `\nSaldo do mês: R$ ${context.balance.toFixed(2)}`;
      }
      if (context.goals && context.goals.length > 0) {
        financialContext += `\nMetas ativas: ${context.goals.map((g: any) => `${g.title} (${g.current_amount}/${g.target_amount})`).join(', ')}`;
      }
      if (context.recentTransactions && context.recentTransactions.length > 0) {
        financialContext += `\nÚltimas transações: ${context.recentTransactions.map((t: any) => 
          `${t.type === 'expense' ? '-' : '+'}R$${t.amount} em ${t.category}`
        ).join(', ')}`;
      }
    }

    const systemWithContext = SYSTEM_PROMPT + (financialContext ? `\n\nCONTEXTO FINANCEIRO ATUAL DO USUÁRIO:${financialContext}` : '');

    console.log('Sending request to AI gateway with messages:', messages.length);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemWithContext },
          ...messages,
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Muitas requisições. Aguarde um momento e tente novamente." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Limite de uso atingido. Adicione créditos para continuar." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      return new Response(JSON.stringify({ error: "Erro ao processar sua mensagem." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const assistantMessage = data.choices?.[0]?.message?.content || "Desculpe, não consegui processar sua mensagem.";

    console.log('AI response:', assistantMessage.substring(0, 100));

    return new Response(JSON.stringify({ message: assistantMessage }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in finance-chat function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
