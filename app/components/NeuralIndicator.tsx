'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

type Signal = {
    id: number;
    text: string;
    type: 'INTEL' | 'SYSTEM';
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

export default function NeuralIndicator({ context }: { context: 'funds' | 'fno' }) {
    const [signals, setSignals] = useState<Signal[]>([
        {
            id: 1,
            text: context === 'funds'
                ? "Neural Intel Core Active. Initializing Asset Management sub-routines. Monitoring Wealth Engineering parameters."
                : "Derivative Matrix Synced. Initializing Option Calculus and Greeks analysis protocols.",
            type: 'SYSTEM',
            timestamp: new Date()
        }
    ]);
    const [input, setInput] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [signals]);

    const handleSearch = () => {
        if (!input.trim()) return;

        setIsProcessing(true);

        setTimeout(() => {
            let info = "Query unmapped in current Intel Grid. Try keywords: 'SIP', 'Greeks', 'Margin', 'Strategies', or 'Risk'.";
            const lower = input.toLowerCase();

            if (lower.includes('sip')) info = KNOWLEDGE_BASE['sip_power'];
            else if (lower.includes('elss')) info = KNOWLEDGE_BASE['elss_tax'];
            else if (lower.includes('expense')) info = KNOWLEDGE_BASE['expense_ratio'];
            else if (lower.includes('greek')) info = KNOWLEDGE_BASE['option_greeks'];
            else if (lower.includes('margin')) info = KNOWLEDGE_BASE['margin_call'];
            else if (lower.includes('strategy')) info = KNOWLEDGE_BASE['strategies'];
            else if (lower.includes('risk')) info = KNOWLEDGE_BASE['risk_management'];
            else if (lower.includes('fund')) info = KNOWLEDGE_BASE['mf_intro'];
            else if (lower.includes('option') || lower.includes('fno')) info = KNOWLEDGE_BASE['fno_intro'];

            const newSignal: Signal = { id: Date.now(), text: info, type: 'INTEL', timestamp: new Date() };
            setSignals(prev => [...prev, newSignal]);
            setInput('');
            setIsProcessing(false);
        }, 800);
    };

    return (
        <div className="bg-[#0f172a]/40 border border-white/10 rounded-[2.5rem] overflow-hidden flex flex-col h-[600px] backdrop-blur-3xl shadow-3xl">
            <div className="p-8 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-4">
                    <div className={`w-3 h-3 rounded-full animate-pulse ${context === 'funds' ? 'bg-cyan-400 shadow-[0_0_15px_#22d3ee]' : 'bg-emerald-400 shadow-[0_0_15px_#34d399]'}`} />
                    <div>
                        <h4 className="text-sm font-black uppercase tracking-[0.3em] text-white">Neural Indicator</h4>
                        <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">{context === 'funds' ? 'Asset Intelligence Feed' : 'Derivative Analysis Matrix'}</p>
                    </div>
                </div>
                <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest px-3 py-1 bg-white/5 rounded-full border border-white/5">
                    SIGNAL: STABLE
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide font-mono">
                {signals.map((signal) => (
                    <motion.div
                        key={signal.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex flex-col gap-2"
                    >
                        <div className="flex items-center gap-3">
                            <span className={`text-[9px] font-black px-2 py-0.5 rounded ${signal.type === 'SYSTEM' ? 'bg-white/10 text-slate-400' : 'bg-cyan-500/20 text-cyan-400'
                                }`}>
                                [{signal.type}]
                            </span>
                            <span className="text-[9px] text-slate-600 font-bold">
                                {signal.timestamp.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                        </div>
                        <div className={`p-5 rounded-2xl text-[12px] leading-relaxed border ${signal.type === 'SYSTEM'
                            ? 'bg-white/[0.02] text-slate-400 border-white/5'
                            : 'bg-cyan-500/5 text-slate-200 border-cyan-500/20 shadow-[inset_0_0_20px_rgba(34,197,94,0.02)]'
                            }`}>
                            <span className="text-cyan-400 mr-2 opacity-50">{signal.type === 'SYSTEM' ? '>' : '#'}</span>
                            {signal.text}
                        </div>
                    </motion.div>
                ))}
                {isProcessing && (
                    <div className="flex items-center gap-3 text-cyan-400 animate-pulse">
                        <span className="text-[9px] font-black px-2 py-0.5 rounded bg-cyan-500/20">
                            [DECODING]
                        </span>
                        <div className="flex gap-1">
                            <div className="w-1 h-1 bg-cyan-400 rounded-full animate-bounce" />
                            <div className="w-1 h-1 bg-cyan-400 rounded-full animate-bounce delay-100" />
                            <div className="w-1 h-1 bg-cyan-400 rounded-full animate-bounce delay-200" />
                        </div>
                    </div>
                )}
                <div ref={scrollRef} />
            </div>

            <div className="p-8 bg-white/[0.02] border-t border-white/10">
                <div className="relative flex items-center">
                    <div className="absolute left-6 text-cyan-500/50 font-mono text-sm leading-none select-none italic font-black">SEARCH:</div>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        placeholder="TERMINAL QUERY..."
                        className="w-full bg-white/10 border border-white/30 rounded-2xl pl-24 pr-16 py-4 text-sm text-white font-mono focus:outline-none focus:border-cyan-500 transition-all placeholder:text-slate-400"
                        aria-label="Neural Indicator Terminal Query"
                    />
                    <button
                        onClick={handleSearch}
                        className="absolute right-3 w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-white hover:bg-cyan-500 hover:text-black transition-all border border-white/20"
                        aria-label="Execute Search"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </button>
                </div>
                <div className="mt-4 flex gap-4 overflow-x-auto scrollbar-hide">
                    {['GREEKS', 'MARGIN', 'SIP', 'RISK'].map(term => (
                        <button
                            key={term}
                            onClick={() => { setInput(term); setTimeout(handleSearch, 100); }}
                            className="whitespace-nowrap px-3 py-1 rounded bg-white/5 border border-white/10 text-[9px] font-black text-slate-300 hover:text-cyan-400 hover:border-cyan-500/30 transition-all uppercase tracking-widest"
                        >
                            {term}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
