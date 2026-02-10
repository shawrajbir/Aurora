'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import NeuralIndicator from '../components/NeuralIndicator';
import { useAuth } from '@/lib/auth-context';

const CONTRACTS = [
    { id: 'n250ce', symbol: 'NIFTY 20250 CE', type: 'Call', expiry: '15 FEB', strike: 20250, price: 142.50, change: 12.4, oi: '1.2M', iv: 14.2 },
    { id: 'n250pe', symbol: 'NIFTY 20250 PE', type: 'Put', expiry: '15 FEB', strike: 20250, price: 88.20, change: -8.2, oi: '0.9M', iv: 15.8 },
    { id: 'bnk52ce', symbol: 'BANKNIFTY 52000 CE', type: 'Call', expiry: '15 FEB', strike: 52000, price: 412.00, change: 5.1, oi: '2.5M', iv: 18.5 },
    { id: 'bnk52pe', symbol: 'BANKNIFTY 52000 PE', type: 'Put', expiry: '15 FEB', strike: 52000, price: 215.15, change: -15.4, oi: '1.8M', iv: 19.2 },
    { id: 'relfut', symbol: 'RELIANCE FEB FUT', type: 'Future', expiry: '29 FEB', strike: 0, price: 2984.00, change: 0.8, oi: '4.2M', iv: 0 },
    { id: 'tcsfut', symbol: 'TCS FEB FUT', type: 'Future', expiry: '29 FEB', strike: 0, price: 4122.50, change: -0.4, oi: '3.1M', iv: 0 },
];

export default function FuturesAndOptions() {
    const [contracts, setContracts] = useState(CONTRACTS);
    const [isMounted, setIsMounted] = useState(false);
    const [showVideo, setShowVideo] = useState(false);

    // Transaction State
    const { user } = useAuth();
    const [balance, setBalance] = useState(100000);
    const [fnoPortfolio, setFnoPortfolio] = useState<any[]>([]); // [{ contractId: 'n250ce', quantity: 50, avgPrice: 140 }]
    const [selectedContract, setSelectedContract] = useState<any>(null);
    const [qty, setQty] = useState('50'); // Default lot size usually
    const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        setIsMounted(true);
        window.scrollTo(0, 0); // Force scroll reset
        if (user) {
            const key = `aurora_state_${user.email}`;
            const storedState = localStorage.getItem(key);
            if (storedState) {
                const state = JSON.parse(storedState);
                setBalance(state.balance ?? 100000);
                setFnoPortfolio(state.fnoPortfolio ?? []);
            }
        }

        const interval = setInterval(() => {
            setContracts(prev => prev.map(c => {
                const step = c.price * 0.001;
                const change = (Math.random() - 0.5) * step;
                return {
                    ...c,
                    price: c.price + change,
                    change: c.change + (Math.random() - 0.5) * 0.5
                };
            }));
        }, 800);
        return () => clearInterval(interval);
    }, []);

    const saveState = (newBalance: number, newPortfolio: any[]) => {
        if (!user) return;
        const key = `aurora_state_${user.email}`;
        const storedState = JSON.parse(localStorage.getItem(key) || '{}');
        const newState = { ...storedState, balance: newBalance, fnoPortfolio: newPortfolio };
        localStorage.setItem(key, JSON.stringify(newState));
    };

    const handleTransaction = (mode: 'buy' | 'sell') => {
        const quantity = parseInt(qty);
        if (isNaN(quantity) || quantity <= 0) {
            setToast({ message: 'Invalid quantity entered', type: 'error' });
            return;
        }

        const currentContract = contracts.find(c => c.id === selectedContract.id);
        if (!currentContract) return;

        const totalValue = currentContract.price * quantity;

        if (mode === 'buy') {
            if (totalValue > balance) {
                setToast({ message: 'Insufficient margin in terminal', type: 'error' });
                return;
            }

            const existing = fnoPortfolio.find(p => p.contractId === currentContract.id);
            let newPortfolio;

            if (existing) {
                const totalQty = existing.quantity + quantity;
                const newAvgPrice = ((existing.quantity * existing.avgPrice) + totalValue) / totalQty;
                newPortfolio = fnoPortfolio.map(p => p.contractId === currentContract.id ? { ...p, quantity: totalQty, avgPrice: newAvgPrice } : p);
            } else {
                newPortfolio = [...fnoPortfolio, { contractId: currentContract.id, quantity: quantity, avgPrice: currentContract.price }];
            }

            const newBalance = balance - totalValue;
            setBalance(newBalance);
            setFnoPortfolio(newPortfolio);
            saveState(newBalance, newPortfolio);
            setToast({ message: `Successfully executed LONG position in ${currentContract.symbol}`, type: 'success' });
        } else {
            const existing = fnoPortfolio.find(p => p.contractId === currentContract.id);
            if (!existing || existing.quantity < quantity) {
                setToast({ message: 'Insufficient contracts held for exit', type: 'error' });
                return;
            }

            const newQty = existing.quantity - quantity;
            let newPortfolio;
            if (newQty <= 0) {
                newPortfolio = fnoPortfolio.filter(p => p.contractId !== currentContract.id);
            } else {
                newPortfolio = fnoPortfolio.map(p => p.contractId === currentContract.id ? { ...p, quantity: newQty } : p);
            }

            const newBalance = balance + totalValue;
            setBalance(newBalance);
            setFnoPortfolio(newPortfolio);
            saveState(newBalance, newPortfolio);
            setToast({ message: `Successfully EXIT position from ${currentContract.symbol}`, type: 'success' });
        }

        setSelectedContract(null);
        setQty('50');
        setTimeout(() => setToast(null), 3000);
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
                <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-emerald-600/10 blur-[150px] rounded-full"></div>
                <div className="absolute bottom-[20%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full"></div>
            </div>

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="max-w-[1600px] mx-auto relative z-10"
            >
                <motion.header variants={itemVariants} className="mb-16 flex flex-col md:flex-row justify-between items-center md:items-end gap-10">
                    <div className="text-center md:text-left">
                        <h1 className="text-6xl font-black mb-4 tracking-tighter uppercase italic text-white">Derivatives Engine</h1>
                        <p className="text-slate-500 font-black text-[10px] tracking-[0.5em] uppercase">High-Frequency F&O Matrix & Option Greeks</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="bg-white/5 border border-white/10 px-8 py-5 rounded-2xl backdrop-blur-3xl text-center min-w-[180px] shadow-2xl">
                            <p className="text-[10px] text-slate-500 font-black uppercase mb-1 tracking-widest">Available Margin</p>
                            <p className="text-2xl font-black text-emerald-400 font-mono italic">₹{balance.toLocaleString()}</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 px-8 py-5 rounded-2xl backdrop-blur-3xl text-center min-w-[180px] shadow-2xl">
                            <p className="text-[10px] text-slate-500 font-black uppercase mb-1 tracking-widest">Mark-to-Market</p>
                            <p className="text-2xl font-black text-white font-mono italic">
                                ₹{fnoPortfolio.reduce((acc, p) => {
                                    const contract = contracts.find(c => c.id === p.contractId);
                                    return acc + (p.quantity * (contract?.price || 0));
                                }, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                            </p>
                        </div>
                    </div>
                </motion.header>

                <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 mb-12">
                    {['Open Interest', 'Max Pain', 'Put-Call Ratio', 'Theta Decay'].map((label, i) => (
                        <motion.div key={label} variants={itemVariants} className="bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-md">
                            <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.3em] mb-3">{label}</p>
                            <div className="flex items-end justify-between">
                                <p className="text-2xl font-black font-mono italic">
                                    {i === 0 ? '12.4B' : i === 1 ? '20200' : i === 2 ? '0.94' : '-14.2%'}
                                </p>
                                <div className="w-12 h-6 bg-emerald-500/20 rounded-full flex items-center justify-center">
                                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_#34d399]" />
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Position Strategy Lab */}
                <div className="mb-32">
                    <motion.div variants={itemVariants} className="bg-white/[0.02] border border-white/5 rounded-[4rem] p-12 md:p-20 relative overflow-hidden">
                        {/* Decorative Gradient Glow */}
                        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-emerald-500/5 blur-[120px] rounded-full -translate-y-1/2 -translate-x-1/2" />

                        <div className="flex flex-col xl:flex-row-reverse gap-20 items-center relative z-10">
                            <div className="flex-1 space-y-8 text-right">
                                <div>
                                    <h2 className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.8em] mb-6">Signal Matrix</h2>
                                    <h3 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.85] text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/20">
                                        Neural Signals <br /> <span className="text-emerald-400">For Precision Entry</span>
                                    </h3>
                                </div>
                                <div className="flex justify-end">
                                    <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-2xl text-right">
                                        Analyze volatility surfaces, calculate neural decay (Theta), and simulate Greeks sensitivity with our institutional-grade Signals before executing high-leverage positions.
                                    </p>
                                </div>
                                <div className="flex gap-6 pt-4 justify-end">
                                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest self-center">Real-Time Risk Computation Active</p>
                                    <div className="flex space-x-2">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#34d399]" />
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="w-full xl:w-[450px] flex-shrink-0">
                                <NeuralIndicator context="fno" />
                            </div>
                        </div>
                    </motion.div>
                </div>

                <motion.div variants={itemVariants} className="bg-white/5 border border-white/10 rounded-[3rem] overflow-hidden backdrop-blur-3xl shadow-3xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white/5 text-slate-500 text-[11px] font-black uppercase tracking-[0.3em]">
                                <tr>
                                    <th className="p-8">Contract Identification</th>
                                    <th className="p-8">Type</th>
                                    <th className="p-8">Strike/Expiry</th>
                                    <th className="p-8">Option Greeks (IV)</th>
                                    <th className="p-8">LTP (Tick)</th>
                                    <th className="p-8">Volatility (%)</th>
                                    <th className="p-8 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {contracts.map((contract) => (
                                    <tr key={contract.id} className="group hover:bg-white/[0.03] transition-all duration-500">
                                        <td className="p-8">
                                            <div>
                                                <div className="font-black text-white text-base tracking-tight mb-1">{contract.symbol}</div>
                                                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{contract.oi} Open Contracts</div>
                                            </div>
                                        </td>
                                        <td className="p-8">
                                            <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${contract.type === 'Call' ? 'bg-cyan-500/10 text-cyan-500' :
                                                contract.type === 'Put' ? 'bg-rose-500/10 text-rose-500' :
                                                    'bg-indigo-500/10 text-indigo-500'
                                                }`}>
                                                {contract.type}
                                            </span>
                                        </td>
                                        <td className="p-8">
                                            <div className="font-black text-white text-sm">{contract.expiry}</div>
                                            <div className="text-[10px] text-slate-500 font-bold">{contract.strike > 0 ? `Strike: ${contract.strike}` : 'No Strike'}</div>
                                        </td>
                                        <td className="p-8">
                                            <div className="text-[10px] text-slate-500 font-black uppercase mb-1">Implied Vol</div>
                                            <div className="text-sm font-black text-cyan-400 font-mono">{contract.iv > 0 ? `${contract.iv}%` : 'N/A'}</div>
                                        </td>
                                        <td className="p-8 font-mono font-black italic text-lg text-white">
                                            ₹{contract.price.toFixed(2)}
                                        </td>
                                        <td className="p-8">
                                            <span className={`px-2 py-1 rounded-md text-[11px] font-black ${contract.change >= 0 ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'}`}>
                                                {contract.change >= 0 ? '+' : ''}{contract.change.toFixed(2)}%
                                            </span>
                                        </td>
                                        <td className="p-8 text-right">
                                            <div className="flex justify-end gap-4">
                                                {fnoPortfolio.find(p => p.contractId === contract.id) && (
                                                    <button
                                                        onClick={() => setSelectedContract(contract)}
                                                        className="px-6 py-3.5 bg-rose-500/10 text-rose-500 border border-rose-500/10 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-rose-500 hover:text-white transition-all duration-500"
                                                    >
                                                        Exit Position
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => setSelectedContract(contract)}
                                                    className="px-8 py-3.5 bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-emerald-400 hover:scale-110 active:scale-95 transition-all duration-500 shadow-2xl"
                                                >
                                                    {fnoPortfolio.find(p => p.contractId === contract.id) ? 'Add Lots' : 'Execute Long'}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>

                {/* Derivatives Masterclass Section */}
                <motion.section variants={itemVariants} className="mt-32">
                    <div className="flex flex-col xl:flex-row-reverse gap-16 items-center">
                        <div className="flex-1 space-y-10">
                            <div>
                                <h2 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.6em] mb-4">Masterclass</h2>
                                <h3 className="text-5xl font-black italic tracking-tighter uppercase leading-none">Executing the <br /> <span className="text-emerald-400">Perfect Hedge</span></h3>
                            </div>
                            <p className="text-slate-400 text-xl leading-relaxed font-medium">
                                Derivatives are the ultimate tool for sophisticated risk management. Master the complex calculus of Futures and Options to protect your capital and capture alpha in any market condition.
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {[
                                    { title: 'The Option Greeks', desc: 'Master Delta, Gamma, Theta, and Vega to calculate your strategy\'s neural decay.' },
                                    { title: 'Margin Optimization', desc: 'Execute multi-leg strategies to minimize margin requirements & maximize leverage.' },
                                    { title: 'Hedging Protocols', desc: 'Create iron-clad protection for your equity portfolio using Index Puts.' },
                                    { title: 'Implied Volatility', desc: 'Decode IV Crushes and analyze volatility surfaces for high-probability entries.' }
                                ].map((item, i) => (
                                    <div key={i} className="group p-6 bg-white/5 rounded-3xl border border-white/5 transition-all duration-500 hover:border-emerald-500/30">
                                        <h4 className="text-[10px] font-black text-white uppercase tracking-widest mb-3 flex items-center gap-3">
                                            <div className="w-1 h-1 bg-emerald-400 rounded-full group-hover:scale-[3] transition-transform duration-500" />
                                            {item.title}
                                        </h4>
                                        <p className="text-[12px] text-slate-500 leading-relaxed font-bold uppercase tracking-tight">{item.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 w-full">
                            <div className="relative aspect-video rounded-[3rem] overflow-hidden border border-white/10 group shadow-3xl">
                                <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/20 to-blue-500/20 z-10"></div>
                                {/* Video Placeholder Image */}
                                <img
                                    src="https://images.unsplash.com/photo-1624550186191-8664ecb99616?q=80&w=2070&auto=format&fit=crop"
                                    alt="F&O Masterclass"
                                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-60"
                                />
                                <div className="absolute inset-0 flex items-center justify-center z-20">
                                    <motion.button
                                        onClick={() => setShowVideo(true)}
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-2xl group-hover:bg-emerald-400 transition-colors duration-500"
                                    >
                                        <div className="translate-x-1">
                                            <svg className="w-10 h-10 text-black" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M8 5v14l11-7z" />
                                            </svg>
                                        </div>
                                    </motion.button>
                                </div>
                                <div className="absolute bottom-10 left-10 z-20">
                                    <p className="text-white text-sm font-black uppercase tracking-[0.4em]">Masterclass 04</p>
                                    <h4 className="text-white text-2xl font-black italic tracking-tighter uppercase">Complex Option Strategies</h4>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.section>

                {/* Video Overlay Modal */}
                <AnimatePresence>
                    {showVideo && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6 md:p-20"
                        >
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                className="relative w-full max-w-6xl aspect-video rounded-[2rem] overflow-hidden shadow-3xl bg-black border border-white/10"
                            >
                                <button
                                    onClick={() => setShowVideo(false)}
                                    className="absolute top-6 right-6 z-10 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white backdrop-blur-xl transition-colors"
                                >
                                    ✕
                                </button>
                                <iframe
                                    className="w-full h-full"
                                    src="https://www.youtube.com/embed/S_8qM7M_YyM?autoplay=1"
                                    title="Options Trading Masterclass"
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    allowFullScreen
                                ></iframe>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* F&O Execution Modal */}
                <AnimatePresence>
                    {selectedContract && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[110] bg-[#020617]/95 backdrop-blur-3xl flex items-center justify-center p-6"
                        >
                            <motion.div
                                initial={{ scale: 0.9, y: 20 }}
                                animate={{ scale: 1, y: 0 }}
                                exit={{ scale: 0.9, y: 20 }}
                                className="bg-white/5 border border-white/10 p-10 rounded-[3rem] w-full max-w-xl shadow-4xl relative"
                            >
                                <button
                                    onClick={() => setSelectedContract(null)}
                                    className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors"
                                >
                                    ✕
                                </button>

                                <h3 className="text-3xl font-black italic tracking-tighter mb-2 text-white italic">Execution Protocol</h3>
                                <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mb-8">{selectedContract.symbol} - {selectedContract.type}</p>

                                <div className="space-y-6">
                                    <div className="bg-white/5 border border-white/5 p-6 rounded-3xl">
                                        <p className="text-[10px] text-slate-500 font-black uppercase mb-4 tracking-widest">Contract Quantity (Units)</p>
                                        <input
                                            type="number"
                                            value={qty}
                                            onChange={(e) => setQty(e.target.value)}
                                            placeholder="Enter units..."
                                            className="w-full bg-transparent border-b-2 border-white/10 text-4xl font-mono font-black italic text-white focus:outline-none focus:border-emerald-400 transition-colors py-2"
                                        />
                                        <div className="flex justify-between mt-4">
                                            <p className="text-[10px] text-slate-500 font-bold uppercase">Estimated Premium</p>
                                            <p className="font-mono text-emerald-400 font-black italic">
                                                ₹{(qty ? parseInt(qty) * selectedContract.price : 0).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                                            <p className="text-[9px] text-slate-500 font-black uppercase mb-1">Tick Price</p>
                                            <p className="text-lg font-black font-mono">₹{selectedContract.price.toFixed(2)}</p>
                                        </div>
                                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                                            <p className="text-[9px] text-slate-500 font-black uppercase mb-1">Available Margin</p>
                                            <p className="text-lg font-black font-mono">₹{balance.toLocaleString()}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            onClick={() => handleTransaction('buy')}
                                            className="py-6 bg-white text-black rounded-3xl text-[12px] font-black uppercase tracking-[0.3em] hover:bg-emerald-400 hover:scale-[1.02] transition-all duration-500 shadow-2xl"
                                        >
                                            Execute Buy
                                        </button>
                                        <button
                                            onClick={() => handleTransaction('sell')}
                                            className="py-6 bg-rose-500 text-white rounded-3xl text-[12px] font-black uppercase tracking-[0.3em] hover:bg-rose-600 hover:scale-[1.02] transition-all duration-500 shadow-2xl"
                                        >
                                            Execute Sell/Exit
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Feedback Toast */}
                <AnimatePresence>
                    {toast && (
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 50 }}
                            className={`fixed bottom-10 right-10 z-[120] px-8 py-5 rounded-2xl shadow-3xl flex items-center gap-4 backdrop-blur-3xl border ${toast.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                                }`}
                        >
                            <div className={`w-2 h-2 rounded-full animate-pulse ${toast.type === 'success' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                            <p className="text-[11px] font-black uppercase tracking-widest">{toast.message}</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </main>
    );
}
