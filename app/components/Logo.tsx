'use client';

import { motion } from 'framer-motion';

export default function Logo({ className = "w-8 h-8", animated = true }: { className?: string; animated?: boolean }) {
    return (
        <div
            className={`relative ${className} group`}
            role="img"
            aria-label="Aurora Intelligence Logo"
        >
            {/* Multi-layered Ambient Glow */}
            <div className="absolute inset-[-50%] bg-cyan-500/10 blur-[50px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
            <div className="absolute inset-[-20%] bg-indigo-500/10 blur-[20px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 delay-100"></div>

            <svg
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full relative z-10 overflow-visible"
                aria-hidden="true"
            >
                <title>Aurora Prism Logo</title>
                <defs>
                    {/* Exotic High-Fashion Gradient */}
                    <linearGradient id="aurora-prism" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#22d3ee" />
                        <stop offset="45%" stopColor="#818cf8" />
                        <stop offset="100%" stopColor="#c084fc" />
                    </linearGradient>

                    {/* Neural Core Highlight */}
                    <radialGradient id="core-highlight" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="white" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
                    </radialGradient>

                    {/* High-Fidelity Glow Filter */}
                    <filter id="prism-glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="2.5" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                </defs>

                {/* Structural Foundation (Dark Ribbon) */}
                <motion.path
                    d="M30 85L50 15L70 85"
                    stroke="#0f172a"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={animated ? { pathLength: 0, opacity: 0 } : { pathLength: 1, opacity: 1 }}
                    animate={{ pathLength: 1, opacity: 0.5 }}
                    transition={{ duration: 1.5, ease: "circOut" }}
                />

                {/* Primary Prism Ribbon - The Fashion 'A' */}
                <motion.path
                    d="M25 80C35 40 45 10 50 10C55 10 65 40 75 80"
                    stroke="url(#aurora-prism)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    initial={animated ? { pathLength: 0, opacity: 0 } : { pathLength: 1, opacity: 1 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    filter="url(#prism-glow)"
                />

                {/* Precision Highlight lines (Institutional Detail) */}
                <motion.path
                    d="M42 70L50 30L58 70"
                    stroke="white"
                    strokeWidth="0.75"
                    strokeOpacity="0.4"
                    initial={animated ? { pathLength: 0 } : { pathLength: 1 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.5, delay: 1.2 }}
                />

                {/* The "Fluidity" Crossbar - A stylish wave ribbon */}
                <motion.path
                    d="M32 60Q45 45 50 60T68 60"
                    stroke="url(#aurora-prism)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeOpacity="0.8"
                    initial={animated ? { pathLength: 0, x: -15, opacity: 0 } : { pathLength: 1, x: 0, opacity: 1 }}
                    animate={{ pathLength: 1, x: 0, opacity: 1 }}
                    transition={{ duration: 1.5, delay: 0.8, ease: "backOut" }}
                />

                {/* Top Signal Node (Breathing) */}
                <motion.circle
                    cx="50"
                    cy="10"
                    r="2.5"
                    fill="white"
                    animate={{
                        scale: [1, 1.4, 1],
                        opacity: [0.6, 1, 0.6],
                        filter: ["blur(0px)", "blur(2px)", "blur(0px)"]
                    }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                />

                {/* Neural Core Focal Point */}
                <motion.circle
                    cx="50"
                    cy="48"
                    r="5"
                    fill="url(#core-highlight)"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 0.4 }}
                    transition={{ delay: 1.8, duration: 1.5 }}
                />
            </svg>

            {/* Ambient Orbital Ring (The Fashion Halo) */}
            <motion.div
                className="absolute inset-[-10%] rounded-full border border-white/[0.03] shadow-[inset_0_0_20px_rgba(255,255,255,0.01)]"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
            />
        </div>
    );
}
