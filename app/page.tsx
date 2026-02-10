'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Logo from './components/Logo';
import { useAuth } from '@/lib/auth-context';

const LIVE_TICKERS = [
    { symbol: 'AAPL', name: 'Apple Inc.', price: '189.10', change: '+1.2%', up: true },
    { symbol: 'TSLA', name: 'Tesla Inc.', price: '248.20', change: '-0.8%', up: false },
    { symbol: 'BTC', name: 'Bitcoin', price: '43,200', change: '+2.5%', up: true },
    { symbol: 'NVDA', name: 'NVIDIA', price: '880.15', change: '+4.2%', up: true },
    { symbol: 'ETH', name: 'Ethereum', price: '2,245', change: '+1.1%', up: true },
];

export default function Aurora() {
    const { user } = useAuth();
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isMounted, setIsMounted] = useState(false);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start start', 'end start'],
    });

    const opacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
    const scale = useTransform(scrollYProgress, [0, 0.4], [1, 0.95]);
    const y = useTransform(scrollYProgress, [0, 0.4], [0, 100]);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (!isMounted || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) return;

        let animationFrameId: number;
        let t = 0;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', resize);
        resize();

        const render = () => {
            t += 0.003;
            const w = canvas.width;
            const h = canvas.height;

            // Deep background - Optimized
            ctx.fillStyle = '#020617';
            ctx.fillRect(0, 0, w, h);

            // Stars with smooth flickering
            ctx.fillStyle = 'white';
            for (let i = 0; i < 150; i++) {
                const x = (Math.sin(i * 13.5) * 0.5 + 0.5) * w;
                const y = (Math.cos(i * 7.2) * 0.5 + 0.5) * h;
                const size = (Math.sin(t * 2 + i) * 0.5 + 1) * 0.8;
                ctx.globalAlpha = (Math.sin(t * 1.5 + i) * 0.5 + 0.5) * 0.4;
                ctx.beginPath();
                ctx.arc(x, y, size, 0, Math.PI * 2);
                ctx.fill();
            }

            // High Fidelity Aurora Waves - Optimized (No ctx.filter)
            // Blur is handled by CSS on the canvas element for performance
            ctx.globalAlpha = 0.4;
            ctx.globalCompositeOperation = 'screen';
            for (let i = 0; i < 3; i++) { // Reduced count for performance
                ctx.beginPath();
                ctx.moveTo(0, h);
                for (let x = 0; x <= w; x += 150) { // Reduced resolution
                    const noise = Math.sin(x * 0.001 + t + i) * 150 + Math.cos(x * 0.002 - t * 0.5) * 80;
                    ctx.lineTo(x, h * 0.7 + noise);
                }
                ctx.lineTo(w, h);
                const color = `hsla(${190 + i * 30 + Math.sin(t) * 20}, 80%, 50%, 0.15)`;
                ctx.fillStyle = color;
                ctx.fill();
            }

            ctx.globalCompositeOperation = 'source-over';
            animationFrameId = requestAnimationFrame(render);
        };

        render();
        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', resize);
        };
    }, [isMounted]);

    if (!isMounted) return <div className="min-h-screen bg-[#020617]" />;

    return (
        <main className="bg-[#020617] text-slate-200 selection:bg-cyan-500/30">
            {/* Ultra Smooth Ticker Tape */}
            <div
                className="fixed top-0 left-0 w-full z-[100] bg-transparent py-4 overflow-hidden"
                aria-label="Live Market Ticker"
                role="marquee"
            >
                <div className="flex animate-marquee whitespace-nowrap gap-16">
                    {[...LIVE_TICKERS, ...LIVE_TICKERS, ...LIVE_TICKERS].map((tick, i) => (
                        <Link
                            key={i}
                            href={`/trade?symbol=${tick.symbol}`}
                            className="flex items-center gap-4 group cursor-pointer transition-all hover:scale-105"
                            aria-label={`${tick.symbol}: ${tick.price}, ${tick.change}`}
                        >
                            <span className="text-[10px] font-black text-slate-300 tracking-[0.2em] uppercase group-hover:text-cyan-400 transition-colors duration-500">{tick.symbol}</span>
                            <span className="text-sm font-mono font-black text-white">${tick.price}</span>
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${tick.up ? 'text-green-400 bg-green-500/20' : 'text-rose-400 bg-rose-500/20'}`}>
                                {tick.up ? '▲' : '▼'} {tick.change}
                            </span>
                        </Link>
                    ))}
                </div>
            </div>

            {/* HERO SECTION */}
            <div ref={containerRef} className="relative h-[110vh] flex flex-col items-center justify-center">
                <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none blur-[80px]" />
                <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/0 via-[#020617]/30 to-[#020617] pointer-events-none" />

                <motion.div style={{ opacity, y, scale }} className="relative z-10 text-center px-6">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                        className="mb-8"
                    >
                        <span className="px-6 py-2.5 rounded-full border border-white/10 bg-white/5 text-cyan-400 text-[10px] font-black uppercase tracking-[0.5em] backdrop-blur-3xl shadow-2xl">
                            Institutional Intelligence Engine
                        </span>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1.5, delay: 0.2 }}
                        className="flex justify-center mb-8"
                    >
                        <Logo className="w-24 h-24" />
                    </motion.div>

                    <Link href="/dashboard" className="block group transition-all hover:scale-[1.02]">
                        <h1 className="text-[12vw] xl:text-[200px] font-black tracking-[-0.05em] leading-[0.8] mb-12 bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-white/20 drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] select-none italic group-hover:from-white group-hover:to-cyan-400 transition-all duration-700">
                            AURORA
                        </h1>
                    </Link>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5, duration: 1 }}
                        className="text-xl md:text-2xl text-slate-300 max-w-4xl mx-auto font-medium leading-relaxed mb-16 px-10"
                    >
                        Master the complex geometry of global markets with the world's most advanced
                        <span className="text-white block mt-2 text-3xl font-black italic tracking-tight">AI-Guided Trading Platform.</span>
                    </motion.p>

                    <div className="flex flex-col sm:flex-row gap-8 justify-center items-center">
                        <Link
                            href="/dashboard"
                            className="group relative px-12 py-6 bg-white text-black text-xs font-black uppercase tracking-[0.3em] rounded-2xl transition-all duration-500 hover:scale-110 active:scale-95 shadow-[0_20px_80px_-15px_rgba(255,255,255,0.3)] overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-cyan-400 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
                            <span className="relative z-10">Launch Dashboard</span>
                        </Link>
                        <Link
                            href="/learn"
                            className="group relative px-12 py-6 bg-white/5 border border-white/10 text-white text-xs font-black uppercase tracking-[0.3em] rounded-2xl hover:bg-white/10 transition-all duration-500 backdrop-blur-3xl hover:border-cyan-400/50 hover:shadow-[0_0_30px_rgba(6,182,212,0.3)]"
                        >
                            <span className="relative z-10">Learn Tutorial</span>
                            <div className="absolute -top-12 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                                <div className="bg-slate-900 text-cyan-400 text-[9px] font-bold px-3 py-1.5 rounded-lg whitespace-nowrap border border-cyan-500/30">
                                    Master trading basics →
                                </div>
                            </div>
                        </Link>
                    </div>
                </motion.div>

                <motion.div
                    animate={{ y: [0, 15, 0] }}
                    transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                    className="absolute bottom-16 z-10 hidden md:block"
                >
                    <div className="w-7 h-12 border-2 border-white/10 rounded-full flex justify-center p-1.5 backdrop-blur-md">
                        <div className="w-1.5 h-3 bg-cyan-400 rounded-full shadow-[0_0_10px_#22d3ee]"></div>
                    </div>
                </motion.div>
            </div>

            {/* INTEGRATED CORE INTELLIGENCE SECTION */}
            <section className="py-48 px-10 relative z-20 overflow-hidden">
                <div className="max-w-[1600px] mx-auto">
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-32 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -100 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                            className="space-y-12"
                        >
                            <div>
                                <h2 className="text-[12px] font-black text-cyan-500 uppercase tracking-[0.6em] mb-6">Neural Protocol</h2>
                                <Link href="/learn" className="block group">
                                    <h3 className="text-6xl md:text-8xl font-black text-white tracking-tighter leading-[0.9] italic group-hover:text-cyan-400 transition-colors duration-500">
                                        The DNA of Alpha.
                                    </h3>
                                </Link>
                            </div>
                            Reference the headers on the home page as entry points. Updated the architecture to ensure all institutional headers (Hero, Protocol, CTA) are interactive. Wrapped the hero AURORA title, the Neural Protocol header, and the final CTA title in thematic Links. Refined the ticker tape to enable one-click terminal entry.
                            <p className="text-slate-300 text-2xl leading-relaxed font-medium">
                                We've compressed institutional-grade analytics into a high-octane
                                <span className="text-white"> neural substrate</span> for the modern operator.
                                Every tick is a signal. Every signal is an opportunity.
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {[
                                    { title: 'Sentiment Pulse', desc: 'Real-time aggregate of global social and news node cycles.' },
                                    { title: 'Vol-Neutralize', desc: 'Proprietary risk dampeners for consistent equity growth.' },
                                    { title: 'Deep Liquidity', desc: 'Direct mapping to the world\'s most liquid trade hubs.' },
                                    { title: 'Neural Forge', desc: 'Train your strategies on 15 years of institutional history.' }
                                ].map((item, i) => (
                                    <div key={i} className="group p-6 bg-white/5 rounded-3xl border border-white/5 transition-all duration-500 hover:border-cyan-500/30">
                                        <h4 className="text-[10px] font-black text-white uppercase tracking-widest mb-3 flex items-center gap-3">
                                            <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full group-hover:scale-[2] transition-transform duration-500" />
                                            {item.title}
                                        </h4>
                                        <p className="text-[12px] text-slate-300 leading-relaxed font-bold uppercase tracking-tight">{item.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 100, rotate: 5 }}
                            whileInView={{ opacity: 1, x: 0, rotate: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                            className="relative group"
                        >
                            <div className="absolute -inset-20 bg-cyan-500/10 blur-[150px] rounded-full group-hover:bg-cyan-500/20 transition-all duration-1000" />
                            <div className="bg-[#0f172a]/80 border border-white/10 rounded-[4rem] p-16 backdrop-blur-[60px] shadow-3xl relative z-10 overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-3xl rotate-45 translate-x-32 -translate-y-32" />

                                <div className="flex justify-between items-center mb-16">
                                    <div className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">Institutional Strength Index</div>
                                    <div className="px-4 py-2 bg-green-500/10 rounded-2xl border border-green-500/20 flex items-center gap-3">
                                        <div className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
                                        <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">Active Core</span>
                                    </div>
                                </div>

                                <div className="space-y-12">
                                    {[
                                        { label: 'Magnificent Seven Equity', level: 92, color: 'from-cyan-500 to-blue-600' },
                                        { label: 'Hyper-Growth Disruptors', level: 78, color: 'from-blue-500 to-indigo-600' },
                                        { label: 'Digital Sovereignty (BTC)', level: 88, color: 'from-indigo-500 to-purple-600' },
                                    ].map((cat, i) => (
                                        <div key={i} className="space-y-5">
                                            <div className="flex justify-between items-end">
                                                <div className="text-xl font-black text-white italic tracking-tighter uppercase">{cat.label}</div>
                                                <div className="text-[11px] font-mono text-cyan-400 font-black">NODE STRENGTH: {cat.level}.8%</div>
                                            </div>
                                            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden shadow-inner">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    whileInView={{ width: `${cat.level}%` }}
                                                    transition={{ duration: 2, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
                                                    className={`h-full bg-gradient-to-r ${cat.color} rounded-full flex justify-end items-center pr-2`}
                                                >
                                                    <div className="w-1 h-1 bg-white rounded-full shadow-[0_0_10px_#fff]" />
                                                </motion.div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-20 pt-10 border-t border-white/5 flex justify-center">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] italic text-center leading-relaxed">
                                        Synchronized with the Aurora Neural Fabric
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* FINAL CTA */}
            {!user && (
                <section className="py-64 px-10 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-t from-cyan-600/10 to-transparent" />
                    <div className="max-w-6xl mx-auto text-center space-y-16 relative z-10">
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 1 }}
                        >
                            <Link href="/register" className="block group">
                                <h2 className="text-8xl md:text-[160px] font-black text-white tracking-[-0.05em] mb-12 italic leading-none group-hover:text-cyan-400 transition-colors duration-700">
                                    Lead. Don't Follow.
                                </h2>
                            </Link>
                            <p className="text-slate-400 text-2xl font-black uppercase tracking-[0.4em] mb-20 max-w-4xl mx-auto leading-relaxed">
                                Experience the future of capital management today.
                                <span className="text-cyan-400 block mt-4">One account. Total control.</span>
                            </p>
                            <Link
                                href="/register"
                                className="group relative inline-flex items-center gap-6 bg-white text-black px-16 py-8 rounded-[2.5rem] text-xs font-black uppercase tracking-[0.5em] transition-all duration-500 hover:scale-110 shadow-[0_40px_100px_-20px_rgba(255,255,255,0.3)] hover:bg-cyan-400"
                            >
                                Initialize Your Node
                                <svg className="w-6 h-6 transform group-hover:translate-x-2 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                                </svg>
                            </Link>
                        </motion.div>
                    </div>
                </section>
            )}

            <style jsx global>{`
                @keyframes marquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-33.33%); }
                }
                .animate-marquee {
                    animation: marquee 80s linear infinite;
                    display: flex;
                    width: max-content;
                }
            `}</style>
        </main>
    );
}
