'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import Logo from '../components/Logo';

export default function RegisterPage() {
    const router = useRouter();
    const { login } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [experience, setExperience] = useState('beginner');

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const form = e.target as HTMLFormElement;
        const name = (form.elements.namedItem('name') as HTMLInputElement).value;
        const email = (form.elements.namedItem('email') as HTMLInputElement).value;
        const password = (form.elements.namedItem('password') as HTMLInputElement).value;

        try {
            const res = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await res.json();

            if (res.ok) {
                login({ ...data.user, experience });
                router.push('/dashboard');
            } else {
                setError(data.error || 'Registration failed');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center bg-[#020617] text-white p-6 relative overflow-hidden py-24">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_100%,rgba(6,182,212,0.1),transparent_50%)]" />
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-[540px] bg-slate-900/40 backdrop-blur-3xl border border-white/10 p-12 rounded-[3.5rem] shadow-[0_50px_100px_-30px_rgba(0,0,0,0.5)] relative z-10"
            >
                <div className="text-center mb-12">
                    <motion.div
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        className="inline-block p-4 bg-white/5 rounded-3xl border border-white/10 mb-8"
                    >
                        <Logo className="w-12 h-12" />
                    </motion.div>
                    <h1 className="text-4xl font-black mb-3 tracking-tight italic">Initialize Node</h1>
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Establish Neural Registry</p>
                </div>

                <AnimatePresence mode="wait">
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-2xl mb-10 text-[11px] font-bold text-center uppercase tracking-widest"
                        >
                            {error}
                        </motion.div>
                    )}
                </AnimatePresence>

                <form onSubmit={handleRegister} className="space-y-8">
                    <div className="grid grid-cols-1 gap-8">
                        <div className="space-y-3">
                            <label htmlFor="name" className="block text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Subject Name</label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                required
                                className="w-full bg-black/60 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white focus:outline-none focus:border-cyan-500 transition-all shadow-inner placeholder:text-slate-500"
                                placeholder="OPERATOR_NAME"
                            />
                        </div>

                        <div className="space-y-3">
                            <label htmlFor="email" className="block text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Registry Email</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                className="w-full bg-black/60 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white focus:outline-none focus:border-cyan-500 transition-all shadow-inner placeholder:text-slate-500"
                                placeholder="IDENTITY@AURORA.IO"
                            />
                        </div>

                        <div className="space-y-3">
                            <label htmlFor="password" className="block text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Access Cipher</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                className="w-full bg-black/60 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white focus:outline-none focus:border-cyan-500 transition-all shadow-inner placeholder:text-slate-500"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4 text-center">Protocol Clearance</label>
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { id: 'beginner', label: 'Guidance Required', sub: 'NEURAL_ASSIST' },
                                { id: 'pro', label: 'Direct Control', sub: 'TERM_DIRECT' }
                            ].map((level) => (
                                <button
                                    key={level.id}
                                    type="button"
                                    onClick={() => setExperience(level.id)}
                                    className={`p-6 rounded-3xl border transition-all text-center relative overflow-hidden group ${experience === level.id ? 'bg-cyan-500/20 border-cyan-500' : 'bg-black/40 border-white/10'}`}
                                    aria-pressed={experience === level.id}
                                >
                                    <div className={`text-[10px] font-black uppercase tracking-tight mb-1 ${experience === level.id ? 'text-cyan-400' : 'text-slate-500'}`}>{level.label}</div>
                                    <div className="text-[8px] font-black text-slate-600 uppercase tracking-[0.2em]">{level.sub}</div>
                                    {experience === level.id && (
                                        <div className="absolute top-2 right-2">
                                            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_10px_#22d3ee]" />
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full relative group bg-white text-black text-xs font-black uppercase tracking-[0.3em] py-5 rounded-2xl overflow-hidden shadow-[0_30px_60px_-15px_rgba(255,255,255,0.2)] transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 mt-4"
                    >
                        <div className="absolute inset-0 bg-cyan-400 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
                        <span className="relative z-10">{loading ? 'Calibrating...' : 'Authorize Terminal'}</span>
                    </button>
                </form>

                <div className="mt-12 text-center">
                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Already authorized? </span>
                    <Link href="/login" className="text-[10px] font-black text-cyan-400 hover:text-white transition-colors uppercase tracking-widest">Authenticate Registry</Link>
                </div>
            </motion.div>
        </main>
    );
}
