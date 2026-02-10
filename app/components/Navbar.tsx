'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from './Logo';
import { useAuth } from '@/lib/auth-context';

export default function Navbar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();
    const [scrolled, setScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        let ticking = false;
        const handleScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    setScrolled(window.scrollY > 20);
                    ticking = false;
                });
                ticking = true;
            }
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { href: '/', label: 'Home' },
        { href: '/dashboard', label: 'Dashboard' },
        { href: '/funds', label: 'Mutual Funds' },
        { href: '/fno', label: 'F&O' },
        { href: '/learn', label: 'Tutorial' },
        { href: '/quiz', label: 'Quiz' },
        { href: '/simulator', label: 'Simulator' },
        { href: '/trade', label: 'Pro Trade' },
    ];

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${scrolled ? 'py-3 bg-[#020617]/40 backdrop-blur-2xl border-b border-white/5 shadow-2xl' : 'py-6 bg-transparent'}`}>
            <div className="max-w-[1700px] mx-auto px-8 flex items-center justify-between">
                <Link href="/" className="group flex items-center gap-3 relative z-10">
                    <div className="relative">
                        <Logo className="w-10 h-10 group-hover:scale-110 transition-transform duration-500" />
                        <div className="absolute -inset-2 bg-cyan-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <span className="text-2xl font-black tracking-tighter text-white uppercase italic">Aurora</span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden lg:flex gap-1 bg-white/5 p-1.5 rounded-2xl backdrop-blur-3xl border border-white/10 shadow-inner">
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`relative px-6 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 rounded-xl group ${isActive ? 'text-white' : 'text-slate-500 hover:text-white'}`}
                            >
                                {isActive && (
                                    <motion.div
                                        layoutId="nav-active"
                                        className="absolute inset-0 bg-white/20 rounded-xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]"
                                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                    />
                                )}
                                <span className="relative z-10">{link.label}</span>
                                {!isActive && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[1px] bg-cyan-500 group-hover:w-1/2 transition-all duration-500" />}
                            </Link>
                        );
                    })}
                </div>

                {/* User Actions */}
                <div className="flex items-center gap-6 relative z-10">
                    {user ? (
                        <div className="flex items-center gap-4">
                            <Link
                                href="/profile"
                                className={`group flex items-center gap-4 px-6 py-3 rounded-2xl transition-all duration-500 border ${pathname === '/profile' ? 'bg-white text-black border-white shadow-[0_20px_50px_-10px_rgba(255,255,255,0.3)]' : 'bg-white/5 border-white/10 text-white hover:border-cyan-500/30'}`}
                            >
                                <div className={`w-2.5 h-2.5 rounded-full ${pathname === '/profile' ? 'bg-cyan-500 animate-pulse' : 'bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.8)]'}`}></div>
                                <span className="text-[11px] font-black uppercase tracking-[0.15em]">{user.name.split(' ')[0]}</span>
                            </Link>
                            <button
                                onClick={logout}
                                className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white/5 border border-white/20 text-slate-300 hover:text-rose-400 hover:border-rose-500/30 transition-all duration-500 hover:bg-rose-500/10 group"
                                title="De-authorize Terminal"
                                aria-label="Logout and De-authorize Terminal"
                            >
                                <svg className="w-5 h-5 transform group-hover:rotate-90 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4-4v12" />
                                </svg>
                            </button>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            className="relative group px-8 py-3.5 bg-white text-black text-[10px] font-black uppercase tracking-[0.3em] rounded-2xl hover:scale-105 active:scale-95 transition-all duration-500 shadow-[0_15px_40px_-10px_rgba(255,255,255,0.3)] overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-cyan-400 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
                            <span className="relative z-10">Initialize Access</span>
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
