'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function ProfilePage() {
    const [user, setUser] = useState<any>(null);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    if (!isMounted) return <div className="min-h-screen bg-[#020617]" />;

    return (
        <main className="min-h-screen bg-[#020617] text-slate-200 pt-32 pb-12 px-6">
            <div className="max-w-2xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[#0f172a]/90 border border-slate-800 rounded-[3rem] p-12 shadow-3xl backdrop-blur-2xl relative overflow-hidden"
                >
                    {/* Decorative Background */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-[100px] rounded-full -translate-y-32 translate-x-32"></div>

                    <div className="relative z-10">
                        <div className="flex flex-col items-center mb-12">
                            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-3xl font-black text-white shadow-2xl shadow-cyan-900/40 mb-6">
                                {user?.name ? user.name[0].toUpperCase() : 'U'}
                            </div>
                            <h1 className="text-3xl font-black tracking-tight text-white mb-2">{user?.name || 'Authorized User'}</h1>
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]"></div>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Verified Registry Node</span>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-6">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Neural Registry (Email)</label>
                                <p className="text-lg font-bold text-slate-200">{user?.email || 'Not Registered'}</p>
                            </div>

                            <div className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-6">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Trading Classification</label>
                                <div className="flex items-center gap-3">
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${user?.experience === 'pro' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'}`}>
                                        {user?.experience === 'pro' ? 'Veteran / Professional' : 'New Trader / Guided'}
                                    </span>
                                    {user?.experience === 'beginner' && (
                                        <span className="text-[9px] font-bold text-slate-500 italic">AI Assistant Enabled</span>
                                    )}
                                </div>
                            </div>

                            <div className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-6">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Account Security</label>
                                <div className="flex justify-between items-center">
                                    <p className="text-sm font-bold text-slate-400">Identity Cipher</p>
                                    <span className="text-xs font-mono text-slate-600">••••••••••••</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-12 flex flex-col gap-4">
                            <Link
                                href="/dashboard"
                                className="w-full py-5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-black uppercase tracking-[0.2em] rounded-2xl text-center transition-all border border-slate-700/50"
                            >
                                Return to DashBoard
                            </Link>
                            <button
                                onClick={() => {
                                    localStorage.removeItem('user');
                                    window.location.href = '/login';
                                }}
                                className="w-full py-5 text-rose-500 text-xs font-black uppercase tracking-[0.2em] hover:bg-rose-500/5 rounded-2xl transition-all"
                            >
                                log out
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </main>
    );
}
