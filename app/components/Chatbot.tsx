'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';

type InfoNode = {
    id: number;
    title: string;
    content: string;
    type: 'MARKET' | 'TERM' | 'STRATEGY';
    timestamp: Date;
};

const KNOWLEDGE_BASE: Record<string, { title: string, content: string, type: 'MARKET' | 'TERM' | 'STRATEGY' }> = {
    'sip': { title: 'SIP Logic', content: "Systematic Investment Plan: Mathematically averages out acquisition cost. Prevents emotional market entry errors.", type: 'STRATEGY' },
    'greeks': { title: 'Option Greeks', content: "Calculated risk parameters: Delta (Sensitivity), Theta (Entropy), Vega (Volatility), Gamma (Acceleration).", type: 'STRATEGY' },
    'rsi': { title: 'RSI Indicator', content: "Relative Strength Index: Momentum oscillator measuring speed and change of price movements. >70 is Overbought.", type: 'MARKET' },
    'margin': { title: 'Capital Margin', content: "Collateral required for leverage. Low margin triggers liquidation protocols to prevent debt accumulation.", type: 'TERM' },
    'elss': { title: 'Tax Engineering', content: "ELSS funds provide 80C compliance with a 3-year neural lock-in. Ideal for long-term equity growth.", type: 'TERM' },
};

export default function MarketGuardian() {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [nodes, setNodes] = useState<InfoNode[]>([]);

    useEffect(() => {
        setNodes([
            {
                id: 1,
                title: 'Guardian Core Active',
                content: `${user ? `Operator ${user.name.split(' ')[0]} authenticated.` : 'General access authorized.'} Monitoring market signals and institutional patterns. Terminal Query mode initialized.`,
                type: 'MARKET',
                timestamp: new Date()
            }
        ]);
    }, [user]);

    const [query, setQuery] = useState('');
    const nodesEndRef = useRef<HTMLDivElement>(null);

    const handleQuery = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!query.trim()) return;

        const lowerQuery = query.toLowerCase();
        let found = false;

        for (const key in KNOWLEDGE_BASE) {
            if (lowerQuery.includes(key)) {
                const node = KNOWLEDGE_BASE[key];
                setNodes(prev => [...prev, { ...node, id: Date.now(), timestamp: new Date() }]);
                found = true;
                break;
            }
        }

        if (!found) {
            setNodes(prev => [...prev, {
                id: Date.now(),
                title: 'Data Unmapped',
                content: "Current query is out of sync with the Signal Database. Try: 'RSI', 'SIP', 'Greeks', or 'Margin'.",
                type: 'MARKET',
                timestamp: new Date()
            }]);
        }

        setQuery('');
    };

    return (
        <div className="fixed bottom-10 right-10 z-[110]">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 50, filter: 'blur(10px)' }}
                        animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, scale: 0.9, y: 50, filter: 'blur(10px)' }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="bg-[#0b1625]/60 border border-white/10 w-96 max-w-[calc(100vw-40px)] h-[600px] mb-8 rounded-[3rem] overflow-hidden flex flex-col backdrop-blur-3xl shadow-[0_50px_100px_-20px_rgba(0,0,0,0.8)]"
                    >
                        {/* Status Header */}
                        <div className="p-8 border-b border-white/10 bg-white/[0.03] flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_12px_#22d3ee]"></div>
                                    <div className="absolute inset-0 bg-cyan-400 rounded-full animate-ping opacity-25"></div>
                                </div>
                                <div>
                                    <h4 className="text-[11px] font-black text-white uppercase tracking-[0.3em] italic">Market Guardian</h4>
                                    <p className="text-[8px] text-slate-500 font-black uppercase tracking-[0.1em]">Intelligence Terminal V4.0</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="w-10 h-10 flex items-center justify-center rounded-2xl bg-white/10 border border-white/20 text-slate-300 hover:text-white hover:bg-white/20 transition-all duration-300"
                                aria-label="Close Intelligence Terminal"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Node Stream */}
                        <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
                            <AnimatePresence initial={false}>
                                {nodes.map((node) => (
                                    <motion.div
                                        key={node.id}
                                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        transition={{ duration: 0.4, ease: "easeOut" }}
                                        className="space-y-3"
                                    >
                                        <div className="flex justify-between items-center px-1">
                                            <div className={`text-[8px] font-black px-3 py-1 rounded-lg border italic tracking-widest ${node.type === 'MARKET' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' :
                                                node.type === 'STRATEGY' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                    'bg-white/5 text-slate-400 border-white/10'
                                                }`}>
                                                {node.type}
                                            </div>
                                            <span className="text-[8px] font-black text-slate-600 font-mono tracking-tighter opacity-50 uppercase">
                                                TIMESTAMP: {node.timestamp.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                            </span>
                                        </div>
                                        <div className="p-6 bg-white/[0.04] border border-white/5 rounded-3xl relative group/node overflow-hidden">
                                            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-cyan-500/50 to-transparent group-hover/node:via-cyan-400 transition-all" />
                                            <h5 className="text-[11px] font-black text-white uppercase tracking-wider mb-2 italic group-hover/node:text-cyan-400 transition-colors">{node.title}</h5>
                                            <p className="text-[12px] text-slate-400 leading-relaxed font-medium">{node.content}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            <div ref={nodesEndRef} className="h-4" />
                        </div>

                        {/* Terminal Input */}
                        <form onSubmit={handleQuery} className="p-8 border-t border-white/10 bg-white/[0.02]">
                            <div className="relative group/input">
                                <input
                                    type="text"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="MAP NEW SIGNAL PROTOCOL..."
                                    className="w-full bg-black/60 border border-white/20 rounded-2xl px-6 py-4 text-[11px] text-white font-black uppercase tracking-[0.2em] focus:outline-none focus:border-cyan-500/70 transition-all placeholder:text-slate-500 shadow-inner italic"
                                    aria-label="Terminal Query Input"
                                />
                                <button
                                    type="submit"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white rounded-xl text-black hover:bg-cyan-400 hover:scale-110 active:scale-95 transition-all shadow-[0_10px_30px_-10px_rgba(255,255,255,0.2)]"
                                    aria-label="Submit Query"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                    </svg>
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {!isOpen && (
                <motion.button
                    whileHover={{ scale: 1.05, y: -5 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsOpen(true)}
                    className="w-20 h-20 bg-white flex items-center justify-center rounded-[2rem] border-[3px] border-cyan-400/50 shadow-[0_20px_50px_-10px_rgba(6,182,212,0.4)] relative group overflow-hidden"
                    aria-label="Open Market Guardian Intelligence Terminal"
                >
                    <div className="absolute inset-0 bg-gradient-to-tr from-cyan-400 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <svg className="w-10 h-10 text-black relative z-10 group-hover:text-white transition-colors duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <div className="absolute -inset-2 bg-gradient-to-tr from-cyan-400/20 to-blue-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse" />
                </motion.button>
            )}
        </div>
    );
}
