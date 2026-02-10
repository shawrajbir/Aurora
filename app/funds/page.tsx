'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import NeuralIndicator from '../components/NeuralIndicator';
import Logo from '../components/Logo';
import { useAuth } from '@/lib/auth-context';

const FUNDS = [
    { id: 'qsc', name: 'Quant Small Cap Fund', category: 'Equity: Small Cap', rating: 5, aum: '12,450 Cr', nav: 215.42, risk: 'Very High' },
    { id: 'h100', name: 'HDFC Top 100 Fund', category: 'Equity: Large Cap', rating: 4, aum: '28,120 Cr', nav: 942.18, risk: 'High' },
    { id: 'ipru', name: 'ICICI Pru Bluechip', category: 'Equity: Large Cap', rating: 5, aum: '42,900 Cr', nav: 84.15, risk: 'High' },
    { id: 'pflexi', name: 'Parag Parikh Flexi Cap', category: 'Equity: Flexi Cap', rating: 5, aum: '58,200 Cr', nav: 72.10, risk: 'High' },
    { id: 'ustb', name: 'SBI Ultra Short Term Debt', category: 'Debt: Ultra Short', rating: 4, aum: '15,600 Cr', nav: 3412.55, risk: 'Moderate' },
    { id: 'mbal', name: 'Mirae Asset Balanced', category: 'Hybrid: Aggressive', rating: 4, aum: '22,100 Cr', nav: 28.92, risk: 'High' },
];

export default function MutualFunds() {
    const [fundData, setFundData] = useState(FUNDS);
    const [isMounted, setIsMounted] = useState(false);
    const [showVideo, setShowVideo] = useState(false);
    const [balance, setBalance] = useState(100000);
    const [mfPortfolio, setMfPortfolio] = useState<any[]>([]);
    const { user } = useAuth();

    // Filter State
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');

    useEffect(() => {
        setIsMounted(true);
        window.scrollTo(0, 0); // Force scroll reset
        if (user) {
            const key = `aurora_state_${user.email}`;
            const storedState = localStorage.getItem(key);
            if (storedState) {
                const state = JSON.parse(storedState);
                setBalance(state.balance ?? 100000);
                setMfPortfolio(state.mfPortfolio ?? []);
            }
        }

        const interval = setInterval(() => {
            setFundData(prev => prev.map(f => ({
                ...f,
                nav: f.nav + (Math.random() - 0.5) * (f.nav * 0.002)
            })));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const filteredFunds = fundData.filter(fund => {
        const matchesSearch = fund.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === 'All' || fund.category.includes(activeCategory);
        return matchesSearch && matchesCategory;
    });

    const saveState = (newBalance: number, newPortfolio: any[]) => {
        if (!user) return;
        const key = `aurora_state_${user.email}`;
        localStorage.setItem(key, JSON.stringify({
            balance: newBalance,
            mfPortfolio: newPortfolio
        }));
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, x: -20 },
        visible: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 120, damping: 20 } }
    };

    if (!isMounted) return <div className="min-h-screen bg-[#020617]" />;

    return (
        <main className="min-h-screen bg-[#020617] text-white pt-32 pb-20 px-6 md:px-12 relative overflow-hidden">
            {/* Background Atmosphere */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
                <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/10 blur-[150px] rounded-full"></div>
                <div className="absolute bottom-[20%] right-[-10%] w-[50%] h-[50%] bg-violet-600/10 blur-[120px] rounded-full"></div>
            </div>

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="max-w-[1600px] mx-auto relative z-10"
            >
                <motion.header variants={itemVariants} className="mb-16 flex flex-col md:flex-row justify-between items-center md:items-end gap-10">
                    <div className="text-center md:text-left">
                        <h1 className="text-7xl font-black mb-4 tracking-tighter uppercase italic text-white leading-none">Asset Intelligence</h1>
                        <p className="text-slate-500 font-black text-[10px] tracking-[0.5em] uppercase">Global Mutual Fund Engine & Real-Time Portfolio Optimization</p>
                    </div>
                    <div className="flex flex-col md:flex-row gap-6">
                        <div className="bg-white/[0.03] border border-white/10 px-8 py-5 rounded-2xl backdrop-blur-3xl text-center min-w-[200px] shadow-2xl">
                            <p className="text-[10px] text-slate-500 font-black uppercase mb-1 tracking-widest text-center">Available Liquidity</p>
                            <p className="text-2xl font-black text-white font-mono italic">₹{balance.toLocaleString()}</p>
                        </div>
                        <div className="bg-white/[0.03] border border-white/10 px-8 py-5 rounded-2xl backdrop-blur-3xl text-center min-w-[240px] shadow-2xl group">
                            <p className="text-[10px] text-cyan-500 font-black uppercase mb-1 tracking-widest text-center">Net Asset Valuation</p>
                            <div className="flex flex-col items-center">
                                <p className="text-2xl font-black text-cyan-400 font-mono italic">
                                    ₹{mfPortfolio.reduce((acc, p) => {
                                        const fund = fundData.find(f => f.id === p.fundId);
                                        return acc + (p.units * (fund?.nav || 0));
                                    }, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                </p>
                                <div className="text-[9px] font-black text-white/40 uppercase tracking-tighter mt-1">
                                    Invested: ₹{mfPortfolio.reduce((acc, p) => acc + (p.units * p.avgNav), 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.header>

                <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 mb-16">
                    <motion.div variants={itemVariants} className="bg-white/[0.03] border border-white/10 p-10 rounded-[3rem] backdrop-blur-3xl shadow-3xl col-span-1 xl:col-span-1">
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.3em] mb-6">Discovery Engine</p>
                        <div className="relative mb-8">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search funds..."
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                            />
                        </div>
                        <div className="flex flex-col gap-3">
                            {['All', 'Equity', 'Debt', 'Hybrid'].map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={`px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${activeCategory === cat
                                        ? 'bg-white text-black shadow-2xl scale-105'
                                        : 'bg-white/5 text-slate-400 hover:bg-white/10'
                                        }`}
                                >
                                    {cat} Allocation
                                </button>
                            ))}
                        </div>

                        <div className="mt-12 pt-10 border-t border-white/5">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-[10px] text-slate-500 font-black uppercase">Holding Architecture</p>
                                <p className="text-[10px] text-white font-black">{mfPortfolio.length} Assets</p>
                            </div>
                            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: '65%' }}
                                    className="h-full bg-cyan-500 shadow-[0_0_10px_#22d3ee]"
                                />
                            </div>
                        </div>
                    </motion.div>

                    <div className="col-span-1 xl:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredFunds.slice(0, 3).map((fund, i) => (
                            <motion.div
                                key={fund.id}
                                variants={itemVariants}
                                whileHover={{ y: -10, scale: 1.02 }}
                                className="bg-white/[0.03] border border-white/10 p-10 rounded-[3rem] backdrop-blur-3xl shadow-3xl group transition-all duration-500 hover:border-cyan-500/30"
                            >
                                <div className="flex justify-between items-start mb-8">
                                    <div className="w-16 h-16 rounded-[1.5rem] bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-cyan-500 transition-colors duration-500">
                                        <Logo className="w-8 h-8 opacity-40 group-hover:opacity-100 group-hover:text-black" />
                                    </div>
                                    <div className="text-right">
                                        <div className="flex gap-1 mb-2">
                                            {[...Array(fund.rating)].map((_, i) => (
                                                <div key={i} className="w-1.5 h-1.5 bg-cyan-400 rounded-full" />
                                            ))}
                                        </div>
                                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest px-3 py-1 bg-white/5 rounded-full">
                                            {fund.risk}
                                        </div>
                                    </div>
                                </div>
                                <h3 className="text-xl font-black mb-1 group-hover:text-cyan-400 transition-colors">{fund.name}</h3>
                                <p className="text-slate-500 text-[11px] font-bold uppercase mb-6 tracking-tight">{fund.category}</p>

                                <div className="flex justify-between items-end border-t border-white/5 pt-6">
                                    <div>
                                        <p className="text-[10px] text-slate-500 font-black uppercase mb-1">Live NAV</p>
                                        <p className="text-2xl font-mono font-black italic">₹{fund.nav.toFixed(2)}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] text-slate-500 font-black uppercase mb-1">AUM</p>
                                        <p className="text-sm font-black text-white">{fund.aum}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Neural Signal Matrix Section */}
                <div className="mb-32">
                    <motion.div variants={itemVariants} className="bg-white/[0.02] border border-white/5 rounded-[4rem] p-12 md:p-20 relative overflow-hidden">
                        {/* Decorative Gradient Glow */}
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />

                        <div className="flex flex-col xl:flex-row gap-20 items-center relative z-10">
                            <div className="flex-1 space-y-8">
                                <div>
                                    <h2 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.8em] mb-6">Neural Signals</h2>
                                    <h3 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.85] text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/20">
                                        The Intelligence <br /> <span className="text-cyan-400">Behind Your Wealth</span>
                                    </h3>
                                </div>
                                <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-2xl">
                                    The Neural Indicator provides real-time quantitative fund metrics and heuristic financial signals to help beginners navigate portfolio architecture and risk parity.
                                </p>
                                <div className="flex gap-6 pt-4">
                                    <div className="flex -space-x-3">
                                        {[1, 2, 3, 4].map(i => (
                                            <div key={i} className="w-10 h-10 rounded-full border-2 border-[#020617] bg-white/10" />
                                        ))}
                                    </div>
                                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest self-center">Trusted by 12,000+ Asset Managers</p>
                                </div>
                            </div>
                            <div className="w-full xl:w-[450px] flex-shrink-0">
                                <NeuralIndicator context="funds" />
                            </div>
                        </div>
                    </motion.div>
                </div>

                <motion.div variants={itemVariants} className="bg-white/[0.02] border border-white/10 rounded-[3.5rem] overflow-hidden backdrop-blur-3xl shadow-4xl mb-20">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white/[0.03] text-slate-500 text-[11px] font-black uppercase tracking-[0.4em]">
                                <tr>
                                    <th className="p-10">Fund Specification</th>
                                    <th className="p-10 text-center">Neural Rating</th>
                                    <th className="p-10">Risk Profile</th>
                                    <th className="p-10">Alpha Price (NAV)</th>
                                    <th className="p-10 text-right">Execution</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredFunds.map((fund) => (
                                    <tr key={fund.id} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="p-10">
                                            <div className="flex items-center gap-6">
                                                <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                                                    <Logo className="w-7 h-7 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                                                </div>
                                                <div>
                                                    <div className="text-white font-black text-lg group-hover:text-cyan-400 transition-colors uppercase italic">{fund.name}</div>
                                                    <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">{fund.category}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-10">
                                            <div className="flex justify-center gap-1.5">
                                                {[...Array(5)].map((_, i) => (
                                                    <div key={i} className={`w-2 h-2 rounded-full ${i < fund.rating ? 'bg-cyan-400 shadow-[0_0_8px_#22d3ee]' : 'bg-white/10'}`} />
                                                ))}
                                            </div>
                                        </td>
                                        <td className="p-10">
                                            <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black uppercase text-center w-32 tracking-widest text-slate-400 group-hover:border-cyan-500/30 transition-all">
                                                {fund.risk}
                                            </div>
                                        </td>
                                        <td className="p-10">
                                            <div className="font-mono text-xl font-black text-white italic">₹{fund.nav.toFixed(2)}</div>
                                            <div className="text-[9px] text-slate-500 font-black uppercase mt-1">AUM: {fund.aum}</div>
                                        </td>
                                        <td className="p-10 text-right">
                                            <button className="px-8 py-3.5 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-cyan-400 transition-all shadow-xl hover:scale-105 active:scale-95">
                                                Invest Now
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            </motion.div>
        </main>
    );
}
