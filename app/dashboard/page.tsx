'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';

const STOCKS = [
    { id: 'btc', symbol: 'BTCUSDT', name: 'Bitcoin (Live)', isCrypto: true, basePrice: 42000 },
    { id: 'eth', symbol: 'ETHUSDT', name: 'Ethereum (Live)', isCrypto: true, basePrice: 2200 },
    { id: 'tsla', symbol: 'TSLA', name: 'Tesla Inc.', isCrypto: false, basePrice: 167.50 },
    { id: 'aapl', symbol: 'AAPL', name: 'Apple Inc.', isCrypto: false, basePrice: 172.20 },
    { id: 'nvda', symbol: 'NVDA', name: 'NVIDIA', isCrypto: false, basePrice: 880.00 },
];

type MarketState = {
    [symbol: string]: {
        price: number;
        change: number;
    }
}

export default function Dashboard() {
    const { user } = useAuth();
    const [marketData, setMarketData] = useState<MarketState>({});
    const [isMounted, setIsMounted] = useState(false);
    const [balance, setBalance] = useState(100000);
    const [portfolio, setPortfolio] = useState<any[]>([]);
    const [netWorthHistory, setNetWorthHistory] = useState<number[]>([]);
    const [prevValue, setPrevValue] = useState(100000);

    useEffect(() => {
        setIsMounted(true);
        if (user) {
            const key = `aurora_state_${user.email}`;
            const storedState = localStorage.getItem(key);
            if (storedState) {
                const state = JSON.parse(storedState);
                setBalance(state.balance ?? 100000);
                const holdings = state.portfolio ?? [];
                if (holdings.length === 0) {
                    const mock = [{ symbol: 'BTCUSDT', quantity: 0.5, avgPrice: 42000 }];
                    setPortfolio(mock);
                    localStorage.setItem(key, JSON.stringify({ ...state, portfolio: mock }));
                } else {
                    setPortfolio(holdings);
                }
            } else {
                const mock = [{ symbol: 'BTCUSDT', quantity: 0.5, avgPrice: 42000 }];
                const initialState = { balance: 100000, portfolio: mock };
                localStorage.setItem(key, JSON.stringify(initialState));
                setBalance(100000);
                setPortfolio(mock);
            }
        }

        const loadInitialPrices = async () => {
            const initial: MarketState = {};
            await Promise.all(STOCKS.map(async (s) => {
                if (s.isCrypto) {
                    try {
                        const res = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${s.symbol}`);
                        const data = await res.json();
                        initial[s.symbol] = {
                            price: parseFloat(data.lastPrice),
                            change: parseFloat(data.priceChangePercent)
                        };
                    } catch (e) {
                        initial[s.symbol] = { price: s.basePrice, change: 0 };
                    }
                } else {
                    initial[s.symbol] = { price: s.basePrice, change: (Math.random() - 0.5) * 5 };
                }
            }));
            setMarketData(initial);
        };

        loadInitialPrices();

        const streams = STOCKS.filter(s => s.isCrypto).map(s => `${s.symbol.toLowerCase()}@ticker`).join('/');
        const ws = new WebSocket(`wss://stream.binance.com:9443/ws/${streams}`);

        ws.onmessage = (event) => {
            const msg = JSON.parse(event.data);
            if (msg.e === '24hrTicker') {
                setMarketData(prev => ({
                    ...prev,
                    [msg.s]: {
                        price: parseFloat(msg.c),
                        change: parseFloat(msg.P)
                    }
                }));
            }
        };

        const stockInterval = setInterval(() => {
            setMarketData(prev => {
                const next = { ...prev };
                STOCKS.filter(s => !s.isCrypto).forEach(s => {
                    const current = next[s.symbol] || { price: s.basePrice, change: 0 };
                    const newPrice = current.price + (Math.random() - 0.5) * (current.price * 0.0005);
                    next[s.symbol] = {
                        price: newPrice,
                        change: current.change + (Math.random() - 0.5) * 0.1
                    };
                });
                return next;
            });
        }, 1000);

        return () => {
            ws.close();
            clearInterval(stockInterval);
        };
    }, []);

    const formatVal = (val: number, isPercent: boolean = false) => {
        if (!isMounted) return '---';
        if (isPercent) return `${val > 0 ? '+' : ''}${val.toFixed(2)}%`;
        return `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const portfolioValue = balance + portfolio.reduce((acc, p) => {
        const asset = STOCKS.find(s => s.symbol === p.symbol);
        const price = marketData[p.symbol]?.price || asset?.basePrice || 0;
        return acc + (price * p.quantity);
    }, 0);

    useEffect(() => {
        if (portfolioValue > 0) {
            setNetWorthHistory(prev => [...prev, portfolioValue].slice(-30));
            setTimeout(() => setPrevValue(portfolioValue), 500);
        }
    }, [Math.floor(portfolioValue * 10)]);

    const diff = portfolioValue - prevValue;

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1, delayChildren: 0.3 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30, scale: 0.95 },
        visible: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { type: "spring", stiffness: 100, damping: 15 }
        }
    };

    if (!isMounted) return <div className="min-h-screen bg-[#020617]" />;

    return (
        <main className="min-h-screen bg-[#020617] text-white pt-32 pb-12 px-6 md:px-12 relative">
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/10 blur-[120px] rounded-full"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full"></div>
            </div>

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="max-w-[1600px] mx-auto relative z-10"
            >
                <motion.header variants={itemVariants} className="mb-16 flex flex-col xl:flex-row justify-between items-center xl:items-end gap-10">
                    <div className="text-center xl:text-left">
                        <motion.h1 className="text-5xl font-black mb-3 tracking-tighter text-white uppercase italic">Command Center</motion.h1>
                        <div className="flex items-center justify-center xl:justify-start gap-3">
                            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_10px_#22d3ee]"></div>
                            <p className="text-slate-300 font-black text-[10px] tracking-[0.4em] uppercase">Neural Link Status: <span className="text-white">OPTIMIZED</span></p>
                        </div>
                    </div>

                    <div className="flex items-center gap-10 bg-white/5 p-8 rounded-[3rem] border border-white/10 shadow-3xl backdrop-blur-3xl group hover:border-cyan-500/30 transition-all duration-500 hover:scale-[1.02]">
                        <div className="w-32 h-16 flex items-end gap-1">
                            {netWorthHistory.map((val, i) => {
                                const min = Math.min(...netWorthHistory);
                                const max = Math.max(...netWorthHistory);
                                const height = max === min ? 50 : ((val - min) / (max - min)) * 100;
                                return (
                                    <motion.div
                                        key={i}
                                        initial={{ height: 0 }}
                                        animate={{ height: `${Math.max(15, height)}%` }}
                                        className={`w-1.5 rounded-full transition-colors duration-700 ${val >= prevValue ? 'bg-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.4)]' : 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.4)]'}`}
                                    />
                                );
                            })}
                        </div>

                        <div className="text-right min-w-[240px]">
                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-2 font-mono italic">Total Portfolio Equity</p>
                            <div className="flex items-center justify-end gap-4">
                                {diff !== 0 && (
                                    <motion.span
                                        initial={{ opacity: 0, x: 10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className={`text-[12px] font-black italic px-2 py-1 rounded-lg ${diff > 0 ? 'text-green-400 bg-green-500/10' : 'text-rose-400 bg-rose-500/10'}`}
                                    >
                                        {diff > 0 ? '▲' : '▼'} {formatVal(Math.abs(diff))}
                                    </motion.span>
                                )}
                                <p className={`text-5xl font-mono font-black tracking-tighter transition-all duration-700 ${diff > 0 ? 'text-green-400 text-shadow-glow-green' : diff < 0 ? 'text-rose-400 text-shadow-glow-red' : 'text-white'}`} suppressHydrationWarning>
                                    {formatVal(portfolioValue)}
                                </p>
                            </div>
                        </div>
                    </div>
                </motion.header>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8 mb-16">
                    {[
                        { label: 'Network Depth', val: '1.2M Nodes', color: 'text-white' },
                        { label: 'Risk Exposure', val: 'Low-Neutral', color: 'text-cyan-400' },
                        { label: 'Signal Strength', val: 'Excellent', color: 'text-indigo-400' },
                        { label: 'System Uptime', val: '99.99%', color: 'text-emerald-400' }
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            variants={itemVariants}
                            whileHover={{ y: -8, scale: 1.02 }}
                            className="bg-white/5 border border-white/10 p-8 rounded-[2rem] shadow-2xl backdrop-blur-2xl group transition-all duration-500 hover:border-white/20"
                        >
                            <p className="text-slate-300 text-[10px] uppercase font-black tracking-[0.3em] mb-2">{stat.label}</p>
                            <p className={`text-2xl font-black ${stat.color} tracking-tight group-hover:scale-105 origin-left transition-transform duration-500`}>{stat.val}</p>
                        </motion.div>
                    ))}
                </div>

                <motion.div variants={itemVariants} className="flex justify-between items-center mb-10">
                    <h2 className="text-3xl font-black tracking-tighter uppercase italic text-white flex items-center gap-4">
                        Asset Intelligence Matrix
                        <div className="w-12 h-px bg-white/20"></div>
                    </h2>
                    <div className="flex items-center gap-3 px-5 py-2.5 bg-cyan-500/5 rounded-2xl border border-cyan-500/20 backdrop-blur-md">
                        <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></div>
                        <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Protocol Synchronized</span>
                    </div>
                </motion.div>

                <motion.div variants={itemVariants} className="bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden backdrop-blur-3xl shadow-3xl group transition-all duration-700 hover:border-white/20">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white/5 text-slate-200 text-[11px] font-black uppercase tracking-[0.3em]">
                                <tr>
                                    <th scope="col" className="p-8">Identification</th>
                                    <th scope="col" className="p-8">Neural Price (Tick)</th>
                                    <th scope="col" className="p-8">24h Volatility</th>
                                    <th scope="col" className="p-8 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="font-mono text-sm divide-y divide-white/5">
                                {STOCKS.map((stock) => {
                                    const data = marketData[stock.symbol] || { price: stock.basePrice, change: 0 };
                                    const isPositive = data.change >= 0;

                                    return (
                                        <tr key={stock.id} className="group hover:bg-white/[0.03] transition-all duration-500 border-white/5">
                                            <td className="p-8">
                                                <div className="flex items-center gap-5">
                                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm shadow-2xl transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 ${stock.isCrypto ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'}`}>
                                                        {stock.symbol[0]}
                                                    </div>
                                                    <div>
                                                        <div className="font-black text-white text-base tracking-tight mb-1">{stock.symbol.replace('USDT', '')}</div>
                                                        <div className="text-[10px] text-slate-300 font-bold tracking-widest uppercase">{stock.name}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-8 font-black text-white italic text-lg" suppressHydrationWarning>
                                                {formatVal(data.price)}
                                            </td>
                                            <td className="p-8">
                                                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[12px] font-black shadow-lg ${isPositive ? 'text-green-400 bg-green-400/10 border border-green-500/20' : 'text-rose-400 bg-rose-400/10 border border-rose-500/20'}`} suppressHydrationWarning>
                                                    <span className="text-[10px]">{isPositive ? '▲' : '▼'}</span>
                                                    {formatVal(data.change, true)}
                                                </div>
                                            </td>
                                            <td className="p-8 text-right">
                                                <Link
                                                    href={`/trade?s=${stock.symbol}`}
                                                    className="inline-flex items-center gap-3 bg-white text-black px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 hover:bg-cyan-400 hover:scale-110 active:scale-95 shadow-2xl shadow-black/40"
                                                >
                                                    Initialize Trade
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            </motion.div>
        </main>
    );
}
