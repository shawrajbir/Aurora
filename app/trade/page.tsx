'use client';

import React, { useState, useEffect, Suspense, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import CandleChart, { Candle } from '../components/CandleChart';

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
        history: Candle[];
    }
}

// Advanced AI Guider with Knowledge Base
function AIGuider({ selectedStock, currentPrice, portfolioCount }: { selectedStock: any, currentPrice: number, portfolioCount: number }) {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState<{ role: 'ai' | 'user', content: string }[]>([
        { role: 'ai', content: "I am Aurora AI. I've decoded over 1.4 million market patterns. Ask me anything about trading or this specific asset." }
    ]);
    const [isTyping, setIsTyping] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    const knowledgeBase: { keywords: string[], response: string }[] = [
        { keywords: ['market', 'order'], response: "A Market Order executes instantly at the 'Ask' price. It's high speed but has 'slippage' risk if the market is moving too fast." },
        { keywords: ['bull', 'bear'], response: "A 'Bull' market is optimistic (rising prices), while a 'Bear' market is pessimistic (falling prices). Currently, we are seeing mixed signals." },
        { keywords: ['stop', 'loss'], response: "Security first! A stop-loss is an automatic order to sell if the price hits a certain low, preventing a complete portfolio wipeout." },
        { keywords: ['volume'], response: "High volume during a price move confirms strength. If the price rises on low volume, it's often a 'fakeout'." },
        { keywords: ['crypto', 'bitcoin', 'eth'], response: "Cryptocurrencies are 24/7 markets. They are highly volatile because they lack 'circuit breakers' found in traditional stock exchanges." },
        { keywords: ['rsi', 'indicator'], response: "The Relative Strength Index (RSI) measures if an asset is 'Overbought' (too expensive, RSI > 70) or 'Oversold' (cheap, RSI < 30)." },
        { keywords: ['limit'], response: "Limit orders only execute when the price hits YOUR target. It gives you control over the entry price but might never fill if the price misses your mark." },
        { keywords: ['future', 'prediction'], response: "I cannot predict the future with 100% certainty, but the current chart suggests a period of consolidation before the next major move." }
    ];

    const generateAIResponse = (query: string) => {
        const lowerQuery = query.toLowerCase();

        // Check Knowledge Base
        for (const item of knowledgeBase) {
            if (item.keywords.some(k => lowerQuery.includes(k))) {
                return item.response;
            }
        }

        // Contextual Fallbacks
        if (lowerQuery.includes('price')) return `The current mark price for ${selectedStock.symbol} is ${currentPrice.toFixed(2)}. It reflects real-time aggregate data from the global order book.`;
        if (lowerQuery.includes('help')) return "I can explain order types, chart patterns, indicators like RSI, or give you a strategy review of your current portfolio.";

        return "That's a complex query. In short: trading involves risk. Focus on 'Risk-to-Reward' ratios and always check the Volume Delta before entering a position.";
    };

    const handleSend = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim()) return;

        const userMsg = input;
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setInput("");
        setIsTyping(true);

        setTimeout(() => {
            const aiResponse = generateAIResponse(userMsg);
            setMessages(prev => [...prev, { role: 'ai', content: aiResponse }]);
            setIsTyping(false);
        }, 1200);
    };

    return (
        <div className="fixed bottom-8 right-8 z-[100]">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.9 }}
                        className="bg-[#0f172a] border border-cyan-500/30 w-80 sm:w-96 h-[550px] mb-4 rounded-[2.5rem] shadow-[0_40px_100px_-20px_rgba(6,182,212,0.4)] flex flex-col overflow-hidden backdrop-blur-3xl"
                    >
                        {/* Header */}
                        <div className="p-6 bg-cyan-500/10 border-b border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-2xl bg-cyan-500 flex items-center justify-center font-black text-sm text-white shadow-[0_0_25px_rgba(6,182,212,0.6)]">
                                    AI
                                </div>
                                <div>
                                    <div className="text-[11px] font-black text-cyan-400 uppercase tracking-[0.2em]">Market Intelligence</div>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                                        <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Neural Link Active</span>
                                    </div>
                                </div>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="w-8 h-8 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                            </button>
                        </div>

                        {/* Chat Body */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
                            {messages.map((m, i) => (
                                <div key={i} className={`flex ${m.role === 'ai' ? 'justify-start' : 'justify-end'}`}>
                                    <div className={`max-w-[85%] p-4 rounded-3xl text-[12px] font-bold leading-relaxed shadow-lg ${m.role === 'ai' ? 'bg-slate-800 text-slate-200 rounded-tl-none border border-white/5' : 'bg-gradient-to-br from-cyan-600 to-indigo-700 text-white rounded-tr-none shadow-cyan-900/20'}`}>
                                        {m.content}
                                    </div>
                                </div>
                            ))}
                            {isTyping && (
                                <div className="flex justify-start">
                                    <div className="bg-slate-800/50 p-4 rounded-3xl rounded-tl-none border border-cyan-500/20 text-[11px] font-black italic text-cyan-400 animate-pulse flex items-center gap-2">
                                        <div className="flex gap-1">
                                            <div className="w-1 h-1 bg-cyan-500 rounded-full animate-bounce"></div>
                                            <div className="w-1 h-1 bg-cyan-500 rounded-full animate-bounce delay-75"></div>
                                            <div className="w-1 h-1 bg-cyan-500 rounded-full animate-bounce delay-150"></div>
                                        </div>
                                        Parsing Global Tickers...
                                    </div>
                                </div>
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-6 bg-black/40 border-t border-white/5">
                            <form onSubmit={handleSend} className="relative group">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    placeholder="Type a trading question..."
                                    className="w-full bg-slate-900 border border-slate-700 rounded-2xl py-4 pl-5 pr-14 text-[12px] font-bold text-white placeholder:text-slate-600 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 outline-none transition-all"
                                />
                                <button
                                    type="submit"
                                    disabled={!input.trim()}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-cyan-500 rounded-xl flex items-center justify-center text-white shadow-lg disabled:opacity-30 disabled:grayscale transition-all hover:bg-cyan-400 group-hover:scale-105 active:scale-95"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
                                </button>
                            </form>
                            <div className="mt-4 flex flex-wrap gap-2">
                                {['Stop Loss', 'Bull Market', 'Indicators'].map(label => (
                                    <button
                                        key={label}
                                        onClick={() => { setInput(label); handleSend(); }}
                                        className="text-[9px] font-black text-slate-500 hover:text-cyan-400 uppercase tracking-widest transition-colors"
                                    >
                                        #{label.replace(' ', '')}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`group relative w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_20px_50px_-10px_rgba(6,182,212,0.6)] transition-all duration-700 active:scale-90 ${isOpen ? 'rotate-[225deg]' : 'hover:scale-110 hover:-translate-y-2'}`}
            >
                <div className="absolute inset-0 rounded-full bg-cyan-400 animate-ping opacity-10"></div>
                {isOpen ? (
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                ) : (
                    <div className="flex flex-col items-center">
                        <div className="w-6 h-6 border-2 border-white/50 rounded-full flex items-center justify-center p-1 group-hover:border-white transition-colors">
                            <div className="w-full h-full bg-white rounded-full animate-pulse shadow-[0_0_15px_#fff]"></div>
                        </div>
                        <span className="text-[9px] font-black text-white mt-1.5 tracking-widest uppercase">Aurora</span>
                    </div>
                )}
            </button>
        </div>
    );
}

function TradeContent() {
    const searchParams = useSearchParams();
    const symbolParam = searchParams.get('s');

    // Find stock from param or default to BTC
    const initialStock = STOCKS.find(s => s.symbol === symbolParam) || STOCKS[0];

    const [selectedStock, setSelectedStock] = useState(initialStock);
    const [marketData, setMarketData] = useState<MarketState>({});
    const [balance, setBalance] = useState(100000);
    const [portfolio, setPortfolio] = useState<any[]>([]);
    const [orderType, setOrderType] = useState<'BUY' | 'SELL'>('BUY');
    const [quantity, setQuantity] = useState(1);
    const [isMounted, setIsMounted] = useState(false);
    const [userExperience, setUserExperience] = useState<string | null>(null);
    const [sessionInitialWorth, setSessionInitialWorth] = useState<number | null>(null);
    const [isSafetyLocked, setIsSafetyLocked] = useState(false);
    const [lockCountdown, setLockCountdown] = useState(0);

    // Initial load
    useEffect(() => {
        setIsMounted(true);

        // Load user and account-specific state
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const user = JSON.parse(storedUser);
            setUserExperience(user.experience || 'beginner');

            const key = `aurora_state_${user.email}`;
            const storedState = localStorage.getItem(key);
            if (storedState) {
                const state = JSON.parse(storedState);
                setBalance(state.balance ?? 100000);
                setPortfolio(state.portfolio ?? []);

                // Set initial worth for session
                const total = (state.balance ?? 100000) + (state.portfolio ?? []).length * 1000; // Simplified
                setSessionInitialWorth(total);
            }
        } else {
            setUserExperience('beginner');
        }

        const loadInitialData = async () => {
            const initialData: MarketState = {};
            await Promise.all(STOCKS.map(async (stock) => {
                if (stock.isCrypto) {
                    try {
                        const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${stock.symbol}&interval=1m&limit=500`);
                        const data = await res.json();
                        if (Array.isArray(data)) {
                            const history: Candle[] = data.map(k => ({
                                time: Number(k[0]),
                                open: parseFloat(k[1]),
                                high: parseFloat(k[2]),
                                low: parseFloat(k[3]),
                                close: parseFloat(k[4]),
                                volume: parseFloat(k[5])
                            }));
                            initialData[stock.symbol] = {
                                price: history[history.length - 1].close,
                                history
                            };
                        }
                    } catch (e) {
                        initialData[stock.symbol] = generateSimulatedData(stock);
                    }
                } else {
                    initialData[stock.symbol] = generateSimulatedData(stock);
                }
            }));
            setMarketData(initialData);
        };

        const generateSimulatedData = (stock: any) => {
            const history: Candle[] = [];
            let price = stock.basePrice;
            const now = Date.now();
            for (let i = 200; i > 0; i--) {
                const vol = price * 0.002;
                const change = (Math.random() - 0.5) * vol;
                history.push({
                    time: now - i * 60000,
                    open: price, high: price + Math.random() * vol, low: price - Math.random() * vol, close: price + change, volume: Math.random() * 100
                });
                price += change;
            }
            return { price, history };
        };

        loadInitialData();
    }, []);

    // Real-time updates
    useEffect(() => {
        if (Object.keys(marketData).length === 0) return;

        const cryptoStocks = STOCKS.filter(s => s.isCrypto);
        const streams = cryptoStocks.map(s => `${s.symbol.toLowerCase()}@kline_1m`).join('/');
        const ws = new WebSocket(`wss://stream.binance.com:9443/ws/${streams}`);

        ws.onmessage = (event) => {
            const msg = JSON.parse(event.data);
            if (msg.e === 'kline') {
                const { s: symbol, k } = msg;
                const candle: Candle = {
                    time: k.t,
                    open: parseFloat(k.o),
                    high: parseFloat(k.h),
                    low: parseFloat(k.l),
                    close: parseFloat(k.c),
                    volume: parseFloat(k.v)
                };

                setMarketData(prev => {
                    const stock = prev[symbol];
                    if (!stock) return prev;
                    let newHistory = [...stock.history];
                    const last = newHistory[newHistory.length - 1];
                    if (last && last.time === candle.time) {
                        newHistory[newHistory.length - 1] = candle;
                    } else if (!last || candle.time > last.time) {
                        newHistory.push(candle);
                        if (newHistory.length > 1000) newHistory.shift();
                    }
                    return { ...prev, [symbol]: { price: candle.close, history: newHistory } };
                });
            }
        };

        const stockInterval = setInterval(() => {
            setMarketData(prev => {
                const next = { ...prev };
                STOCKS.filter(s => !s.isCrypto).forEach(s => {
                    const data = next[s.symbol];
                    if (!data) return;
                    const change = (Math.random() - 0.5) * (data.price * 0.0005);
                    const newPrice = data.price + change;
                    const newHistory = [...data.history];
                    const last = newHistory[newHistory.length - 1];
                    newHistory[newHistory.length - 1] = {
                        ...last,
                        close: newPrice,
                        high: Math.max(last.high, newPrice),
                        low: Math.min(last.low, newPrice),
                        volume: last.volume + Math.random()
                    };
                    next[s.symbol] = { price: newPrice, history: newHistory };
                });
                return next;
            });
        }, 1000);

        return () => {
            ws.close();
            clearInterval(stockInterval);
        };
    }, [Object.keys(marketData).length > 0]);

    // Persist State Changes
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser && isMounted) {
            const user = JSON.parse(storedUser);
            const key = `aurora_state_${user.email}`;
            localStorage.setItem(key, JSON.stringify({ balance, portfolio }));
        }
    }, [balance, portfolio, isMounted]);

    const currentMarket = marketData[selectedStock.symbol];
    const currentPrice = currentMarket?.price || selectedStock.basePrice;
    const currentHistory = currentMarket?.history || [];

    // Net Worth Calculation
    const currentNetWorth = balance + portfolio.reduce((acc, p) => {
        const asset = STOCKS.find(s => s.symbol === p.symbol);
        const price = marketData[p.symbol]?.price || asset?.basePrice || 0;
        return acc + (price * p.quantity);
    }, 0);

    // AI Safety Circuit Breaker Logic
    useEffect(() => {
        if (sessionInitialWorth && currentNetWorth < sessionInitialWorth * 0.95 && !isSafetyLocked) {
            setIsSafetyLocked(true);
            setLockCountdown(60); // 1 minute cooldown
        }
    }, [currentNetWorth, sessionInitialWorth]);

    useEffect(() => {
        if (isSafetyLocked && lockCountdown > 0) {
            const timer = setInterval(() => setLockCountdown(c => c - 1), 1000);
            return () => clearInterval(timer);
        } else if (lockCountdown === 0 && isSafetyLocked) {
            setIsSafetyLocked(false);
            setSessionInitialWorth(currentNetWorth); // Reset threshold
        }
    }, [isSafetyLocked, lockCountdown]);

    const formatPrice = (val: number, digits: number = 2) => {
        if (!isMounted) return `$${val.toFixed(digits)}`;
        return `$${val.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
    };

    const handleOrder = () => {
        const total = currentPrice * quantity;
        if (orderType === 'BUY') {
            if (balance < total) return alert("Insufficient funds");
            setBalance(b => b - total);
            setPortfolio(prev => {
                const existing = prev.find(p => p.symbol === selectedStock.symbol);
                if (existing) return prev.map(p => p.symbol === selectedStock.symbol ? { ...p, quantity: p.quantity + quantity } : p);
                return [...prev, { symbol: selectedStock.symbol, quantity, avgPrice: currentPrice }];
            });
        } else {
            const owned = portfolio.find(p => p.symbol === selectedStock.symbol);
            if (!owned || owned.quantity < quantity) return alert("Insufficient assets");
            setBalance(b => b + total);
            setPortfolio(prev => {
                const remaining = owned.quantity - quantity;
                if (remaining <= 0) return prev.filter(p => p.symbol !== selectedStock.symbol);
                return prev.map(p => p.symbol === selectedStock.symbol ? { ...p, quantity: remaining } : p);
            });
        }
    };

    if (!isMounted) return <div className="min-h-screen bg-[#020617]" />;

    return (
        <main className="min-h-screen bg-[#020617] text-slate-200 pt-24 pb-12 px-6 relative">

            {/* AI SAFETY CIRCUIT BREAKER OVERLAY */}
            <AnimatePresence>
                {isSafetyLocked && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-2xl flex items-center justify-center p-6"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            className="max-w-md w-full bg-[#0f172a] border border-rose-500/30 rounded-[3rem] p-12 text-center shadow-[0_0_100px_-20px_rgba(244,63,94,0.3)]"
                        >
                            <div className="w-20 h-20 bg-rose-500/10 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-rose-500/20">
                                <svg className="w-10 h-10 text-rose-500 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                            </div>

                            <h2 className="text-2xl font-black text-white uppercase tracking-tighter mb-4">Neural Intervention Active</h2>
                            <p className="text-slate-400 text-sm font-bold uppercase tracking-widest leading-relaxed mb-10">
                                Aurora's Risk Processor has detected an <span className="text-rose-500">EXCESSIVE VOLATILITY CYCLE</span> in your portfolio. To prevent emotional liquidation, your execution terminal has been throttled.
                            </p>

                            <div className="bg-slate-900 rounded-2xl p-6 mb-10 text-left border border-white/5">
                                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Protocol Advice</div>
                                <p className="text-xs font-bold text-slate-300 italic">"Successful trading is about survival, not just winning. Step away, breathe, and re-evaluate your strategy once the neural link stabilizes."</p>
                            </div>

                            <div className="flex flex-col items-center gap-2">
                                <div className="text-[10px] font-black text-rose-500 uppercase tracking-[0.3em]">Neural Stabilization In:</div>
                                <div className="text-3xl font-mono font-black text-rose-400">{lockCountdown}s</div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="max-w-[1700px] mx-auto grid grid-cols-1 xl:grid-cols-4 gap-6">

                {/* WATCHLIST */}
                <div className="xl:col-span-1 space-y-4">
                    <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-5 backdrop-blur-xl shadow-xl">
                        <div className="flex justify-between items-center mb-6 px-1">
                            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Global Markets</h2>
                            <div className="flex items-center gap-1.5 px-2 py-1 bg-green-500/10 rounded-lg">
                                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]"></div>
                                <span className="text-[9px] font-black text-green-500">LIVE FEED</span>
                            </div>
                        </div>
                        <div className="space-y-1">
                            {STOCKS.map(s => {
                                const mData = marketData[s.symbol];
                                const price = mData?.price || s.basePrice;
                                const history = mData?.history || [];
                                const lastClose = history.length > 20 ? history[history.length - 20]?.close : (history[0]?.close || price);
                                const change = ((price - lastClose) / lastClose) * 100;

                                return (
                                    <button
                                        key={s.id}
                                        onClick={() => setSelectedStock(s)}
                                        className={`w-full text-left group p-4 rounded-xl transition-all duration-300 border ${selectedStock.id === s.id ? 'bg-cyan-500/10 border-cyan-500/50 shadow-inner' : 'bg-transparent border-transparent hover:bg-white/5'}`}
                                    >
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm transition-transform group-hover:scale-110 ${s.isCrypto ? 'bg-amber-500/20 text-amber-500 font-serif' : 'bg-indigo-500/20 text-indigo-400'}`}>
                                                    {s.symbol[0]}
                                                </div>
                                                <div>
                                                    <div className="font-black text-sm text-slate-100 tracking-tight">{s.symbol.replace('USDT', '')}</div>
                                                    <div className="text-[10px] text-slate-500 font-bold">{s.name}</div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-mono text-sm font-black text-slate-100">{formatPrice(price, 2)}</div>
                                                <div className={`text-[10px] font-black tracking-tighter ${change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                                    {change >= 0 ? '+' : ''}{change.toFixed(2)}%
                                                </div>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 relative overflow-hidden group shadow-xl">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-3xl rounded-full"></div>
                        <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Portfolio Balance</div>
                        <div className="text-3xl font-mono font-black text-slate-100 mb-4 tracking-tighter">{formatPrice(balance, 2)}</div>
                        <div className="space-y-2 pt-4 border-t border-slate-800/50">
                            <div className="flex justify-between text-[11px]">
                                <span className="text-slate-500 font-bold">Unrealized P/L</span>
                                <span className="text-green-500 font-black">+$0.00</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CHART AREA */}
                <div className="xl:col-span-2 space-y-6">
                    <div className="bg-[#0f172a] border border-slate-800 rounded-3xl p-3 h-[600px] shadow-2xl relative overflow-hidden">
                        {currentHistory.length > 0 ? (
                            <CandleChart symbol={selectedStock.symbol.replace('USDT', '')} data={currentHistory} />
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center gap-4 text-slate-400">
                                <div className="w-10 h-10 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
                                <div className="text-xs font-black uppercase tracking-widest animate-pulse font-mono">Synchronizing Real-Time Market Nodes...</div>
                            </div>
                        )}
                    </div>

                    {/* POSITIONS */}
                    <div className="bg-[#0f172a] border border-slate-800 rounded-3xl p-8 shadow-xl">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Active Inventory</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="text-[10px] font-black text-slate-600 uppercase tracking-widest border-b border-slate-800">
                                        <th className="pb-5">Asset</th>
                                        <th className="pb-5">Size</th>
                                        <th className="pb-5 text-right">Entry</th>
                                        <th className="pb-5 text-right">Current</th>
                                        <th className="pb-5 text-right">Profit/Loss</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    {portfolio.map(p => {
                                        const mPrice = marketData[p.symbol]?.price || 0;
                                        const pl = (mPrice - p.avgPrice) * p.quantity;
                                        const ret = ((mPrice - p.avgPrice) / p.avgPrice) * 100;
                                        return (
                                            <tr key={p.symbol} className="border-b border-slate-800/50 hover:bg-white/5 transition-colors">
                                                <td className="py-5 font-black text-slate-100">{p.symbol.replace('USDT', '')}</td>
                                                <td className="py-5 text-slate-400 font-bold">{p.quantity}</td>
                                                <td className="py-5 text-right text-slate-400 font-mono tracking-tighter">{formatPrice(p.avgPrice)}</td>
                                                <td className="py-5 text-right text-slate-100 font-mono font-bold tracking-tighter">{formatPrice(mPrice)}</td>
                                                <td className={`py-5 text-right font-black ${pl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                                    <div className="flex flex-col items-end">
                                                        <span className="font-mono tracking-tighter">{pl >= 0 ? '+' : ''}{pl.toFixed(2)} USD</span>
                                                        <span className="text-[10px]">{ret >= 0 ? '+' : ''}{ret.toFixed(2)}%</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {portfolio.length === 0 && (
                                        <tr><td colSpan={5} className="py-20 text-center text-slate-600 font-black text-[10px] uppercase tracking-widest opacity-30">No Active Data Nodes Found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* TRADE PANEL */}
                <div className="xl:col-span-1">
                    <div className="bg-[#0f172a] border border-slate-800 rounded-3xl p-8 shadow-2xl sticky top-24">
                        <div className="flex items-center gap-4 mb-10">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shadow-lg ${orderType === 'BUY' ? 'bg-green-500 shadow-green-500/20 text-white' : 'bg-red-500 shadow-red-500/20 text-white'}`}>
                                {orderType[0]}
                            </div>
                            <div>
                                <h4 className="font-black text-slate-100 leading-none mb-1">Execute Trade</h4>
                                <div className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{selectedStock.symbol} / MARKET</div>
                            </div>
                        </div>

                        <div className="flex p-1.5 bg-slate-900 rounded-2xl mb-10 border border-slate-800 shadow-inner">
                            <button onClick={() => setOrderType('BUY')} className={`flex-1 py-4 rounded-xl text-[11px] font-black transition-all duration-300 ${orderType === 'BUY' ? 'bg-green-600 text-white shadow-xl shadow-green-900/40' : 'text-slate-500 hover:text-slate-300'}`}>PURCHASE</button>
                            <button onClick={() => setOrderType('SELL')} className={`flex-1 py-4 rounded-xl text-[11px] font-black transition-all duration-300 ${orderType === 'SELL' ? 'bg-red-600 text-white shadow-xl shadow-red-900/40' : 'text-slate-500 hover:text-slate-300'}`}>LIQUIDATE</button>
                        </div>

                        <div className="space-y-8">
                            <div className="group">
                                <div className="flex justify-between items-center mb-3">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Order Amount</label>
                                </div>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={quantity}
                                        onChange={e => setQuantity(Math.max(0.0001, Number(e.target.value)))}
                                        className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-5 px-6 font-mono text-2xl font-black text-slate-100 focus:border-cyan-500/50 outline-none transition-all shadow-inner"
                                    />
                                    <div className="absolute right-6 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-600 tracking-tighter">UNITS</div>
                                </div>
                            </div>

                            <div className="bg-slate-900/50 rounded-2xl p-6 border border-slate-800/50 space-y-4 shadow-inner">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black text-slate-500 uppercase">Tick Price</span>
                                    <span className="text-xs font-mono font-black text-slate-300">{formatPrice(currentPrice)}</span>
                                </div>
                                <div className="flex justify-between items-center pt-4 border-t border-slate-800/50">
                                    <span className="text-xs font-black text-slate-400">Net Value</span>
                                    <span className="text-xl font-mono font-black text-cyan-400 tracking-tighter">{formatPrice(currentPrice * quantity)}</span>
                                </div>
                            </div>

                            <button
                                onClick={handleOrder}
                                className={`w-full py-6 rounded-2xl font-black text-[12px] uppercase tracking-[0.25em] transition-all duration-300 active:scale-[0.98] shadow-2xl ${orderType === 'BUY' ? 'bg-green-600 hover:bg-green-500 text-white shadow-green-900/20' : 'bg-red-600 hover:bg-red-500 text-white shadow-red-900/20'}`}
                            >
                                CONFIRM {orderType}
                            </button>
                        </div>
                    </div>
                </div>

            </div>

            <style jsx global>{`
                .scrollbar-hide::-webkit-scrollbar { display: none; }
                .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </main>
    );
}

export default function TradePage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#020617]" />}>
            <TradeContent />
        </Suspense>
    );
}
