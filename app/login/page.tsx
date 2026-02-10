'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import Logo from '../components/Logo';

export default function LoginPage() {
    const router = useRouter();
    const { login } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const form = e.target as HTMLFormElement;
        const email = (form.elements[0] as HTMLInputElement).value;
        const password = (form.elements[1] as HTMLInputElement).value;

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (res.ok) {
                login(data.user);
                router.push('/dashboard');
            } else {
                setError(data.error || 'Login failed');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center bg-[#020617] text-white p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(6,182,212,0.15),transparent_50%)]" />
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-[480px] bg-slate-900/40 backdrop-blur-3xl border border-white/10 p-12 rounded-[3rem] shadow-[0_50px_100px_-30px_rgba(0,0,0,0.5)] relative z-10"
            >
                <div className="text-center mb-12">
                    <motion.div
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        className="inline-block p-4 bg-white/5 rounded-3xl border border-white/10 mb-8"
                    >
                        <Logo className="w-12 h-12" />
                    </motion.div>
                    <h1 className="text-4xl font-black mb-3 tracking-tight italic">Welcome Back</h1>
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Intelligence Matrix Access</p>
                </div>

                {/* Demo Credentials Helper */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-cyan-500/5 border border-cyan-500/20 rounded-2xl p-4 mb-8"
                >
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center flex-shrink-0">
                            <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                        </div>
                        <div className="flex-1">
                            <div className="text-[10px] font-black text-cyan-400 uppercase tracking-widest mb-2">Quick Demo Access</div>
                            <div className="text-[11px] font-mono text-slate-300 space-y-1">
                                <div><span className="text-slate-500">Email:</span> demo@aurora.ai</div>
                                <div><span className="text-slate-500">Password:</span> password123</div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                <AnimatePresence mode="wait">
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-2xl mb-8 text-[11px] font-bold text-center uppercase tracking-widest overflow-hidden"
                        >
                            {error}
                        </motion.div>
                    )}
                </AnimatePresence>

                <form onSubmit={handleLogin} className="space-y-8">
                    <div className="space-y-3">
                        <label htmlFor="email" className="block text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Email Address</label>
                        <input
                            id="email"
                            type="email"
                            required
                            className="w-full bg-black/60 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all shadow-inner placeholder:text-slate-500 hover:border-white/20"
                            placeholder="your.email@example.com"
                        />
                    </div>

                    <div className="space-y-3">
                        <label htmlFor="password" className="block text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Password</label>
                        <input
                            id="password"
                            type="password"
                            required
                            className="w-full bg-black/60 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all shadow-inner placeholder:text-slate-500 hover:border-white/20"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="group relative w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-5 rounded-2xl font-black text-[11px] uppercase tracking-[0.3em] transition-all duration-500 hover:scale-[1.02] active:scale-[0.98] shadow-[0_20px_60px_-15px_rgba(6,182,212,0.4)] disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                        <span className="relative z-10 flex items-center justify-center gap-3">
                            {loading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Authenticating...
                                </>
                            ) : (
                                <>
                                    Access Dashboard
                                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6"></path>
                                    </svg>
                                </>
                            )}
                        </span>
                    </button>
                </form>

                <div className="mt-10 text-center">
                    <p className="text-[11px] text-slate-500 font-bold">
                        New to Aurora?{' '}
                        <Link href="/register" className="text-cyan-400 hover:text-cyan-300 transition-colors font-black underline decoration-cyan-400/30 hover:decoration-cyan-300">
                            Create Account
                        </Link>
                    </p>
                </div>
            </motion.div>
        </main>
    );
}
