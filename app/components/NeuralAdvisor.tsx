'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';

type Message = {
    id: number;
    text: string;
    sender: 'bot' | 'user';
    timestamp: Date;
};

const KNOWLEDGE_BASE: Record<string, string> = {
    // --- MUTUAL FUNDS ---
    'mf_intro': "Mutual funds are institutional-grade investment vehicles where capital from multiple investors is pooled to acquire a diversified portfolio of securities. Ideal for wealth engineering.",
    'sip_power': "SIP (Systematic Investment Plan) leverages the calculus of Rupee Cost Averaging. By investing fixed amounts, you acquire more units when prices are low, mathematically lowering your average acquisition cost.",
    'elss_tax': "ELSS (Equity Linked Savings Scheme) is a dual-purpose protocol: it provides equity exposure while unlocking tax deductions under Section 80C. It features a mandatory 3-year neural lock-in.",
    'expense_ratio': "The Expense Ratio is the operational cost of managing the fund. In the long-term, a 1% difference can result in a 20-30% variance in your total wealth architecture.",

    // --- F&O ---
    'fno_intro': "Derivatives (F&O) are high-leverage financial symbols that derive value from an underlying asset. They are used for sophisticated hedging or high-frequency speculation.",
    'option_greeks': "Greeks are the partial derivatives of option pricing:\n- **Delta**: Price sensitivity.\n- **Gamma**: Rate of Delta change.\n- **Theta**: Time decay (Entropy).\n- **Vega**: Volatility sensitivity.",
    'margin_call': "Margin is the collateral required to maintain high-leverage positions. A 'Margin Call' occurs when your account value falls below the maintenance requirement.",
    'strategies': "Popular strategies include:\n- **Iron Condor**: Neutral strategy for low volatility.\n- **Straddle**: Bet on high volatility in either direction.\n- **Butterfly**: Precision bet on a specific price range.",

    // --- ADVISORY ---
    'risk_management': "The primary rule of financial engineering: Never risk capital you cannot afford to lose. Use Stop-Loss protocols on every derivative trade.",
};

export default function NeuralAdvisor({ context }: { context: 'funds' | 'fno' }) {
    const { user } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);

    useEffect(() => {
        setMessages([
            {
                id: 1,
                text: context === 'funds'
                    ? `Neural Advisor Active. ${user ? `Welcome, Operator ${user.name.split(' ')[0]}.` : ''} I am specialized in Asset Management and Long-term Wealth Engineering. How can I optimize your fund strategy?`
                    : `Derivatives Specialist Online. ${user ? `Systems ready, Operator ${user.name.split(' ')[0]}.` : ''} I can assist with Option Calculus, Greeks analysis, and Hedging protocols. What is your market outlook?`,
                sender: 'bot',
                timestamp: new Date()
            }
        ]);
    }, [context, user]);

    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = () => {
        if (!input.trim()) return;
        const userMsg: Message = { id: Date.now(), text: input, sender: 'user', timestamp: new Date() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        setTimeout(() => {
            let reply = "Processing query... Please ask about specific terms like 'SIP', 'Greeks', 'Margin', or 'Expense Ratio' for neural retrieval.";
            const lower = input.toLowerCase();

            if (lower.includes('sip')) reply = KNOWLEDGE_BASE['sip_power'];
            else if (lower.includes('elss')) reply = KNOWLEDGE_BASE['elss_tax'];
            else if (lower.includes('expense')) reply = KNOWLEDGE_BASE['expense_ratio'];
            else if (lower.includes('greek')) reply = KNOWLEDGE_BASE['option_greeks'];
            else if (lower.includes('margin')) reply = KNOWLEDGE_BASE['margin_call'];
            else if (lower.includes('strategy')) reply = KNOWLEDGE_BASE['strategies'];
            else if (lower.includes('risk')) reply = KNOWLEDGE_BASE['risk_management'];
            else if (lower.includes('fund')) reply = KNOWLEDGE_BASE['mf_intro'];
            else if (lower.includes('option') || lower.includes('fno')) reply = KNOWLEDGE_BASE['fno_intro'];

            const botMsg: Message = { id: Date.now() + 1, text: reply, sender: 'bot', timestamp: new Date() };
            setMessages(prev => [...prev, botMsg]);
            setIsTyping(false);
        }, 1000);
    };

    return (
        <div className="bg-[#0b1625]/40 border border-white/10 rounded-[3rem] overflow-hidden flex flex-col h-[700px] backdrop-blur-3xl shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] relative group">
            {/* Header */}
            <div className="p-8 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-5">
                    <div className="relative">
                        <div className={`w-3.5 h-3.5 rounded-full animate-pulse ${context === 'funds' ? 'bg-cyan-400' : 'bg-emerald-400'} shadow-[0_0_15px_rgba(6,182,212,0.8)]`} />
                        <div className={`absolute -inset-1 blur-sm rounded-full ${context === 'funds' ? 'bg-cyan-400/50' : 'bg-emerald-400/50'} opacity-50`} />
                    </div>
                    <div>
                        <h4 className="text-sm font-black uppercase tracking-[0.4em] text-white italic">Neural Advisor</h4>
                        <p className="text-[9px] text-slate-500 font-black uppercase tracking-[0.2em]">{context === 'funds' ? 'Wealth Intelligence Node' : 'Derivative Matrix Solver'}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="px-5 py-2.5 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-3">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{context.toUpperCase()}</span>
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-10 space-y-10 scrollbar-hide">
                <AnimatePresence initial={false}>
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 30, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`max-w-[85%] relative group/msg`}>
                                <div className={`px-8 py-6 rounded-[2.5rem] text-sm font-medium leading-[1.7] ${msg.sender === 'user'
                                    ? 'bg-white text-black rounded-tr-none shadow-[0_20px_50px_-10px_rgba(255,255,255,0.2)]'
                                    : 'bg-[#1e293b]/50 text-slate-200 border border-white/10 rounded-tl-none backdrop-blur-md'
                                    }`}>
                                    {msg.text.split('\n').map((line, i) => (
                                        <p key={i} className={i > 0 ? 'mt-3' : ''}>{line}</p>
                                    ))}
                                </div>
                                <div className={`mt-3 text-[9px] font-black uppercase tracking-widest text-slate-600 flex items-center gap-2 ${msg.sender === 'user' ? 'justify-end pr-4' : 'pl-4'}`}>
                                    {msg.sender === 'user' ? 'Operator' : 'AI_GUIDE'}
                                    <span className="opacity-40">•</span>
                                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
                {isTyping && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start pl-4">
                        <div className="bg-white/5 px-6 py-4 rounded-3xl flex gap-2 items-center border border-white/10 backdrop-blur-md">
                            <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                            <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                            <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" />
                        </div>
                    </motion.div>
                )}
                <div ref={scrollRef} className="h-4" />
            </div>

            {/* Input Area */}
            <div className="p-10 bg-white/[0.03] border-t border-white/10">
                <div className="relative group/input flex items-center">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Inquire with the Neural Advisor..."
                        className="w-full bg-black/40 border border-white/10 rounded-[2rem] px-8 py-6 text-sm text-white font-medium focus:outline-none focus:border-cyan-500/50 transition-all pr-24 shadow-inner placeholder:text-slate-600"
                    />
                    <button
                        onClick={handleSend}
                        className="absolute right-3 w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-black hover:bg-cyan-400 hover:scale-110 active:scale-95 transition-all shadow-[0_10px_30px_-10px_rgba(255,255,255,0.3)] group/btn"
                    >
                        <svg className="w-6 h-6 transform group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}
