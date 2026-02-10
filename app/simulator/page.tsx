'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Advanced types for the pro simulator
type OrderType = 'MARKET' | 'LIMIT';
type Side = 'BUY' | 'SELL';

type Asset = {
    id: string;
    symbol: string;
    name: string;
    price: number;
    change24h: number;
    high24h: number;
    low24h: number;
    volume: number;
    isCrypto: boolean;
};

type PortfolioItem = {
    symbol: string;
    quantity: number;
    avgPrice: number;
};

type Order = {
    id: string;
    symbol: string;
    side: Side;
    type: OrderType;
    price: number;
    quantity: number;
    status: 'PENDING' | 'EXECUTED' | 'CANCELLED';
    timestamp: number;
};

type Trade = {
    id: string;
    symbol: string;
    side: Side;
    price: number;
    quantity: number;
    total: number;
    timestamp: number;
    pnl?: number;
};

const INITIAL_ASSETS: Asset[] = [
    { id: 'btc', symbol: 'BTCUSDT', name: 'Bitcoin', price: 42000, change24h: 2.5, high24h: 43000, low24h: 41500, volume: 1200, isCrypto: true },
    { id: 'eth', symbol: 'ETHUSDT', name: 'Ethereum', price: 2200, change24h: -1.2, high24h: 2300, low24h: 2150, volume: 8500, isCrypto: true },
    { id: 'tsla', symbol: 'TSLA', name: 'Tesla Inc.', price: 167.50, change24h: 0.8, high24h: 172, low24h: 165, volume: 45000, isCrypto: false },
    { id: 'nvda', symbol: 'NVDA', name: 'NVIDIA', price: 880.00, change24h: 3.4, high24h: 895, low24h: 870, volume: 12000, isCrypto: false },
    { id: 'aapl', symbol: 'AAPL', name: 'Apple Inc.', price: 185.00, change24h: 0.5, high24h: 188, low24h: 184, volume: 30000, isCrypto: false },
];

export default function SimulatorPage() {
    const [balance, setBalance] = useState(100000);
    const [assets, setAssets] = useState<Asset[]>(INITIAL_ASSETS);
    const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [trades, setTrades] = useState<Trade[]>([]);
    const [selectedAsset, setSelectedAsset] = useState<Asset>(INITIAL_ASSETS[0]);
    const [orderType, setOrderType] = useState<OrderType>('MARKET');
    const [limitPrice, setLimitPrice] = useState<number>(INITIAL_ASSETS[0].price);
    const [quantity, setQuantity] = useState<number>(1);
    const [side, setSide] = useState<Side>('BUY');
    const [isMounted, setIsMounted] = useState(false);
    const [lastTransactionNotice, setLastTransactionNotice] = useState<string | null>(null);

    useEffect(() => {
        setIsMounted(true);
        setLimitPrice(Number(selectedAsset.price.toFixed(2)));

        // Load account-specific state
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const user = JSON.parse(storedUser);
            const key = `aurora_state_${user.email}`;
            const storedState = localStorage.getItem(key);
            if (storedState) {
                const state = JSON.parse(storedState);
                setBalance(state.balance ?? 100000);
                setPortfolio(state.portfolio ?? []);
                setOrders(state.orders ?? []);
                setTrades(state.trades ?? []);
            }
        }
    }, [selectedAsset.id]);

    useEffect(() => {
        if (lastTransactionNotice) {
            const timer = setTimeout(() => setLastTransactionNotice(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [lastTransactionNotice]);

    // Persist State Changes
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser && isMounted) {
            const user = JSON.parse(storedUser);
            const key = `aurora_state_${user.email}`;
            localStorage.setItem(key, JSON.stringify({ balance, portfolio, orders, trades }));
        }
    }, [balance, portfolio, orders, trades, isMounted]);

    // WebSocket + Simulator Engine
    useEffect(() => {
        const cryptoSymbols = assets.filter(a => a.isCrypto).map(a => a.symbol.toLowerCase());
        const streams = cryptoSymbols.map(s => `${s}@ticker`).join('/');
        const ws = new WebSocket(`wss://stream.binance.com:9443/ws/${streams}`);

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.e === '24hrTicker') {
                setAssets(prev => prev.map(a =>
                    a.symbol === data.s ? {
                        ...a,
                        price: parseFloat(data.c),
                        change24h: parseFloat(data.P),
                        high24h: parseFloat(data.h),
                        low24h: parseFloat(data.l),
                        volume: parseFloat(data.v)
                    } : a
                ));
            }
        };

        const stockInterval = setInterval(() => {
            setAssets(prev => prev.map(a => {
                if (a.isCrypto) return a;
                const volatility = a.symbol === 'NVDA' ? 0.001 : 0.0005;
                const change = (Math.random() - 0.5) * (a.price * volatility);
                const newPrice = a.price + change;
                return {
                    ...a,
                    price: newPrice,
                    high24h: Math.max(a.high24h, newPrice),
                    low24h: Math.min(a.low24h, newPrice)
                };
            }));
        }, 1000);

        return () => {
            ws.close();
            clearInterval(stockInterval);
        };
    }, []);

    // Limit Order Processor
    useEffect(() => {
        orders.forEach(order => {
            if (order.status !== 'PENDING') return;
            const asset = assets.find(a => a.symbol === order.symbol);
            if (!asset) return;

            let exec = false;
            if (order.side === 'BUY' && asset.price <= order.price) exec = true;
            if (order.side === 'SELL' && asset.price >= order.price) exec = true;

            if (exec) {
                setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: 'EXECUTED' } : o));
                executeAction(order, asset.price);
            }
        });
    }, [assets]);

    const executeAction = (order: any, executionPrice: number) => {
        const total = executionPrice * order.quantity;

        if (order.side === 'BUY') {
            setBalance(b => b - total);
            setPortfolio(prev => {
                const existing = prev.find(p => p.symbol === order.symbol);
                if (existing) {
                    const newQty = existing.quantity + order.quantity;
                    const newAvg = (existing.quantity * existing.avgPrice + total) / newQty;
                    return prev.map(p => p.symbol === order.symbol ? { ...p, quantity: newQty, avgPrice: newAvg } : p);
                }
                return [...prev, { symbol: order.symbol, quantity: order.quantity, avgPrice: executionPrice }];
            });
            setLastTransactionNotice(`SUCCESS: Purchased ${order.quantity} units of ${order.symbol}`);
        } else {
            const holding = portfolio.find(p => p.symbol === order.symbol);
            const pnl = (executionPrice - (holding?.avgPrice || 0)) * order.quantity;
            setBalance(b => b + total);
            setPortfolio(prev => {
                const existing = prev.find(p => p.symbol === order.symbol);
                if (!existing) return prev;
                const remaining = existing.quantity - order.quantity;
                return remaining <= 0 ? prev.filter(p => p.symbol !== order.symbol) : prev.map(p => p.symbol === order.symbol ? { ...p, quantity: remaining } : p);
            });
            setTrades(prev => [{
                id: Math.random().toString(36).substr(2, 9),
                symbol: order.symbol,
                side: 'SELL',
                price: executionPrice,
                quantity: order.quantity,
                total,
                timestamp: Date.now(),
                pnl
            }, ...prev]);
            setLastTransactionNotice(`SUCCESS: Liquidated ${order.quantity} units of ${order.symbol}. P/L: $${pnl.toFixed(2)}`);
            return;
        }

        setTrades(prev => [{
            id: Math.random().toString(36).substr(2, 9),
            symbol: order.symbol,
            side: order.side,
            price: executionPrice,
            quantity: order.quantity,
            total,
            timestamp: Date.now()
        }, ...prev]);
    };

    const handlePlaceOrder = () => {
        const currentP = orderType === 'MARKET' ? selectedAsset.price : limitPrice;
        const total = currentP * quantity;

        if (side === 'BUY' && total > balance) return alert("Insufficient Privilege Funds");
        if (side === 'SELL') {
            const holding = portfolio.find(p => p.symbol === selectedAsset.symbol);
            if (!holding || holding.quantity < quantity) return alert("Inventory Insufficient");
        }

        if (orderType === 'MARKET') {
            executeAction({ side, symbol: selectedAsset.symbol, quantity }, selectedAsset.price);
        } else {
            const o: Order = {
                id: Math.random().toString(36).substr(2, 9),
                symbol: selectedAsset.symbol,
                side,
                type: 'LIMIT',
                price: limitPrice,
                quantity,
                status: 'PENDING',
                timestamp: Date.now()
            };
            setOrders(prev => [o, ...prev]);
            setLastTransactionNotice(`LIMIT ORDER QUEUED: ${side} ${quantity} ${selectedAsset.symbol} @ $${limitPrice}`);
        }
    };

    const totalEquity = useMemo(() => {
        const pVal = portfolio.reduce((acc, p) => {
            const asset = assets.find(a => a.symbol === p.symbol);
            return acc + (p.quantity * (asset?.price || 0));
        }, 0);
        return balance + pVal;
    }, [balance, portfolio, assets]);

    const formatCur = (val: number) => {
        if (!isMounted) return `$${val.toFixed(2)}`;
        return val.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });
    };

    if (!isMounted) return <div className="min-h-screen bg-[#020617]" />;

    return (
        <main className="min-h-screen bg-[#020617] text-slate-200 pt-28 pb-12 px-6 overflow-hidden relative">
            {/* Background Decorative Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-600/10 blur-[150px] rounded-full pointer-events-none"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[150px] rounded-full pointer-events-none"></div>

            <div className="max-w-[1700px] mx-auto relative z-10">

                {/* ADVANCED STATS HEADER */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                    {[
                        { label: 'Net Liquidity', val: formatCur(totalEquity), color: 'text-white', sub: 'Calculated Equity' },
                        { label: 'Settled Cash', val: formatCur(balance), color: 'text-emerald-400', sub: 'Available Margin' },
                        { label: 'Floating P/L', val: formatCur(totalEquity - 100000), color: (totalEquity - 100000) >= 0 ? 'text-cyan-400' : 'text-rose-400', sub: 'Cumulative Return' },
                        { label: 'Active Exposure', val: `${portfolio.length} Assets`, color: 'text-indigo-400', sub: 'Market Positions' }
                    ].map((s, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-white/[0.03] border border-white/10 backdrop-blur-3xl p-7 rounded-[2rem] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)] flex flex-col justify-between group overflow-hidden relative"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/[0.02] transform rotate-45 translate-x-16 -translate-y-16 group-hover:bg-white/[0.05] transition-colors"></div>
                            <div>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-3">{s.label}</p>
                                <p className={`text-3xl font-mono font-black ${s.color} tracking-tighter`}>{s.val}</p>
                            </div>
                            <p className="text-[10px] font-bold text-slate-400 mt-4 italic opacity-60 group-hover:opacity-100 transition-opacity">{s.sub}</p>
                        </motion.div>
                    ))}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">

                    {/* ASSET TERMINAL */}
                    <div className="xl:col-span-4 space-y-8">
                        <div className="bg-[#0f172a]/90 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl backdrop-blur-2xl">
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Asset Index</h2>
                                <div className="flex items-center gap-1.5 px-3 py-1 bg-green-500/10 rounded-full">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_#22c55e]"></div>
                                    <span className="text-[9px] font-black text-green-500 uppercase tracking-tighter">Live Relay</span>
                                </div>
                            </div>

                            <div className="space-y-3 mb-10 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                                {assets.map(asset => (
                                    <button
                                        key={asset.id}
                                        onClick={() => setSelectedAsset(asset)}
                                        className={`w-full flex justify-between items-center p-5 rounded-[1.5rem] transition-all duration-500 border relative overflow-hidden group ${selectedAsset.id === asset.id ? 'bg-cyan-500/10 border-cyan-500/50 shadow-[inset_0_0_20px_rgba(6,182,212,0.1)]' : 'bg-slate-900/40 border-transparent hover:border-slate-700 hover:bg-slate-800/50'}`}
                                    >
                                        {selectedAsset.id === asset.id && <motion.div layoutId="activeGlow" className="absolute inset-0 bg-cyan-500/5 blur-xl"></motion.div>}
                                        <div className="relative z-10 flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm transition-transform group-hover:scale-110 ${asset.isCrypto ? 'bg-amber-500/20 text-amber-500' : 'bg-indigo-500/20 text-indigo-400'}`}>
                                                {asset.symbol[0]}
                                            </div>
                                            <div className="text-left">
                                                <div className="font-black text-base text-white tracking-tight">{asset.symbol.replace('USDT', '')}</div>
                                                <div className="text-[10px] text-slate-500 font-bold uppercase">{asset.name}</div>
                                            </div>
                                        </div>
                                        <div className="relative z-10 text-right">
                                            <div className="font-mono text-sm font-black text-slate-100">${asset.price.toFixed(2)}</div>
                                            <div className={`text-[10px] font-black tracking-tighter ${asset.change24h >= 0 ? 'text-green-500' : 'text-rose-500'}`}>
                                                {asset.change24h >= 0 ? '+' : ''}{asset.change24h.toFixed(2)}%
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>

                            {/* EXECUTION CORE */}
                            <div className="bg-slate-900/80 rounded-[2rem] p-7 border border-slate-800/50 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-white/[0.02] -translate-y-8 translate-x-8 rounded-full blur-2xl"></div>
                                <div className="flex bg-slate-800 rounded-2xl p-1.5 mb-8">
                                    <button onClick={() => setSide('BUY')} className={`flex-1 py-3 rounded-xl text-[11px] font-black transition-all duration-300 ${side === 'BUY' ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-900/40' : 'text-slate-500 hover:text-slate-300'}`}>PURCHASE</button>
                                    <button onClick={() => setSide('SELL')} className={`flex-1 py-3 rounded-xl text-[11px] font-black transition-all duration-300 ${side === 'SELL' ? 'bg-rose-600 text-white shadow-xl shadow-rose-900/40' : 'text-slate-500 hover:text-slate-300'}`}>LIQUIDATE</button>
                                </div>

                                <div className="space-y-6 mb-10">
                                    <div>
                                        <div className="flex justify-between items-center mb-3">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Pricing Engine</label>
                                            <span className="text-[9px] font-bold text-cyan-500/60 uppercase">Strategy Mode</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            {['MARKET', 'LIMIT'].map(m => (
                                                <button key={m} onClick={() => setOrderType(m as any)} className={`py-3 rounded-xl text-[11px] font-black border transition-all ${orderType === m ? 'border-cyan-500 text-cyan-400 bg-cyan-500/5' : 'border-slate-800 text-slate-600'}`}>{m}</button>
                                            ))}
                                        </div>
                                    </div>

                                    {orderType === 'LIMIT' && (
                                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                                            <label className="text-[10px] font-black text-slate-500 uppercase mb-3 block tracking-widest">Trigger Delta ($)</label>
                                            <input type="number" value={limitPrice} onChange={e => setLimitPrice(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 font-mono text-white text-lg outline-none focus:border-cyan-500/50 transition-colors shadow-inner" />
                                        </motion.div>
                                    )}

                                    <div>
                                        <label className="text-[10px] font-black text-slate-500 uppercase mb-3 block tracking-widest">Quantity Selection</label>
                                        <div className="relative">
                                            <input type="number" value={quantity} onChange={e => setQuantity(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 font-mono text-white text-lg outline-none focus:border-cyan-500/50 transition-colors shadow-inner" />
                                            <div className="absolute right-5 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-600 tracking-widest">UNITS</div>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={handlePlaceOrder}
                                    className={`w-full py-6 rounded-2xl font-black text-xs uppercase tracking-[0.3em] transition-all duration-300 active:scale-[0.97] shadow-22xl ${side === 'BUY' ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/20' : 'bg-rose-600 hover:bg-rose-500 shadow-rose-900/20'}`}
                                >
                                    CONFIRM {orderType} {side}
                                </button>

                                <AnimatePresence>
                                    {lastTransactionNotice && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            className="absolute inset-x-0 bottom-full mb-4 px-6"
                                        >
                                            <div className="bg-slate-900/90 border border-white/10 backdrop-blur-xl p-3 rounded-xl text-center shadow-2xl">
                                                <p className="text-[10px] font-black text-cyan-400 uppercase tracking-tighter">{lastTransactionNotice}</p>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>

                    {/* MARKET DATA RECEPTION */}
                    <div className="xl:col-span-8 space-y-8">
                        {/* INVENTORY TABLE */}
                        <div className="bg-[#0f172a]/90 border border-slate-800 rounded-[2.5rem] p-10 shadow-3xl backdrop-blur-2xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent"></div>
                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-10">Asset Inventory</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] border-b border-slate-800/50">
                                            <th className="pb-6">Nomenclature</th>
                                            <th className="pb-6">Size</th>
                                            <th className="pb-6">Entry Node</th>
                                            <th className="pb-6">Mark Price</th>
                                            <th className="pb-6 text-right">Yield P/L</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-mono">
                                        <AnimatePresence mode="popLayout">
                                            {portfolio.map(p => {
                                                const asset = assets.find(a => a.symbol === p.symbol);
                                                const mPrice = asset?.price || 0;
                                                const pl = (mPrice - p.avgPrice) * p.quantity;
                                                return (
                                                    <motion.tr
                                                        key={p.symbol}
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        className="border-b border-slate-800/30 hover:bg-white/[0.02] transition-colors group"
                                                    >
                                                        <td className="py-6 pr-4">
                                                            <span className="font-black text-white group-hover:text-cyan-400 transition-colors uppercase">{p.symbol.replace('USDT', '')}</span>
                                                        </td>
                                                        <td className="py-6 text-slate-400 font-bold">{p.quantity}</td>
                                                        <td className="py-6 text-slate-500">${p.avgPrice.toFixed(2)}</td>
                                                        <td className="py-6 text-white font-black italic tracking-tighter">${mPrice.toFixed(2)}</td>
                                                        <td className={`py-6 text-right font-black ${pl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                            <div className="flex flex-col items-end">
                                                                <span className="tracking-tighter">{pl >= 0 ? '+' : ''}{pl.toFixed(2)}</span>
                                                                <span className="text-[9px] opacity-60 italic">{((pl / (p.avgPrice * p.quantity)) * 100).toFixed(2)}%</span>
                                                            </div>
                                                        </td>
                                                    </motion.tr>
                                                );
                                            })}
                                        </AnimatePresence>
                                        {portfolio.length === 0 && (
                                            <tr><td colSpan={5} className="py-24 text-center text-slate-700 font-black uppercase text-[10px] tracking-[0.5em] opacity-30">No Active Data Nodes Found</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* QUEUE */}
                            <div className="bg-[#0f172a]/80 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl backdrop-blur-3xl h-[450px] flex flex-col">
                                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-8">Pending Queue</h3>
                                <div className="overflow-y-auto flex-1 space-y-4 pr-3 scrollbar-hide">
                                    <AnimatePresence>
                                        {orders.filter(o => o.status === 'PENDING').map(o => (
                                            <motion.div
                                                key={o.id}
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                                className="bg-slate-900/60 border border-white/5 p-5 rounded-2xl flex justify-between items-center group hover:border-cyan-500/30 transition-all shadow-lg"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-[9px] ${o.side === 'BUY' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-rose-500/20 text-rose-500'}`}>{o.side[0]}</div>
                                                    <div>
                                                        <div className="text-xs font-black text-white tracking-widest uppercase">{o.symbol.replace('USDT', '')}</div>
                                                        <div className="text-[9px] text-slate-500 font-bold mt-0.5 uppercase tracking-tighter">Target: <span className="text-cyan-400 font-mono">${o.price}</span></div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-[11px] font-black text-slate-400">{o.quantity} <span className="text-[9px] font-bold">QTY</span></div>
                                                    <button onClick={() => setOrders(prev => prev.filter(order => order.id !== o.id))} className="text-[9px] font-black text-rose-500 mt-2 hover:underline tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity uppercase">Revoke</button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                    {orders.filter(o => o.status === 'PENDING').length === 0 && (
                                        <div className="flex-1 flex flex-col items-center justify-center gap-3 opacity-20 group">
                                            <div className="w-8 h-8 rounded-full border border-dashed border-slate-400 animate-spin-slow group-hover:border-cyan-400 transition-colors"></div>
                                            <div className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Neutral State</div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* LOGS */}
                            <div className="bg-[#0f172a]/80 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl backdrop-blur-3xl h-[450px] flex flex-col">
                                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-8">System Console</h3>
                                <div className="overflow-y-auto flex-1 space-y-4 pr-3 scrollbar-hide">
                                    {trades.map(t => (
                                        <motion.div
                                            key={t.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="border-b border-white/5 pb-4 last:border-0"
                                        >
                                            <div className="flex justify-between items-center mb-1.5 px-0.5">
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${t.side === 'BUY' ? 'text-emerald-500' : 'text-rose-500'}`}>{t.side} {t.symbol.replace('USDT', '')}</span>
                                                <span className="text-[8px] font-bold text-slate-600 uppercase tracking-tighter">{new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                                            </div>
                                            <div className="text-[11px] font-mono text-slate-400 flex justify-between">
                                                <span>{t.quantity} U @ ${t.price.toFixed(2)}</span>
                                                {t.pnl !== undefined && (
                                                    <span className={`font-black ${t.pnl >= 0 ? 'text-cyan-400' : 'text-rose-400'} animate-pulse`}>
                                                        {t.pnl >= 0 ? 'GAINED' : 'LOSS'}: ${Math.abs(t.pnl).toFixed(2)}
                                                    </span>
                                                )}
                                            </div>
                                        </motion.div>
                                    ))}
                                    {trades.length === 0 && (
                                        <div className="flex-1 flex items-center justify-center opacity-20">
                                            <div className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Awaiting Data</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* Mesh Gradient Animation styles */}
            <style jsx global>{`
                .scrollbar-hide::-webkit-scrollbar { display: none; }
                .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
                @keyframes spin-slow {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .animate-spin-slow {
                    animation: spin-slow 10s linear infinite;
                }
            `}</style>
        </main>
    );
}
