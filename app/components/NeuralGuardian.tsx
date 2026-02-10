'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';

type RiskAlert = {
    id: string;
    type: 'CRITICAL' | 'WARNING' | 'NEURAL';
    title: string;
    message: string;
    impact: string;
};

export default function NeuralGuardian() {
    const { user } = useAuth();
    const [alerts, setAlerts] = useState<RiskAlert[]>([]);

    useEffect(() => {
        const checkRisk = () => {
            if (!user) {
                setAlerts([]);
                return;
            }

            const key = `aurora_state_${user.email}`;
            const state = JSON.parse(localStorage.getItem(key) || '{}');
            const balance = state.balance || 0;
            const mfPortfolio = state.mfPortfolio || [];
            const fnoPortfolio = state.fnoPortfolio || [];
            const stockPortfolio = state.portfolio || []; // For stocks

            const newAlerts: RiskAlert[] = [];

            // --- F&O RISK PROTOCOLS ---
            if (balance < 10000 && fnoPortfolio.length > 0) {
                newAlerts.push({
                    id: 'low_margin_fno',
                    type: 'CRITICAL',
                    title: 'Margin Depletion Detected',
                    message: 'Your available margin is below the safety threshold of ₹10,000 while maintaining active derivative positions.',
                    impact: 'Risk of Liquidation: HIGH'
                });
            }

            if (fnoPortfolio.some((p: any) => p.quantity > 500)) {
                newAlerts.push({
                    id: 'high_leverage',
                    type: 'WARNING',
                    title: 'Excessive Leverage Exposure',
                    message: 'Active positions exceed 500 units. High leverage exponentially increases volatility sensitivity.',
                    impact: 'Delta Sensitivity: EXTREME'
                });
            }

            // --- MUTUAL FUND RISK PROTOCOLS ---
            const totalMfValue = mfPortfolio.reduce((acc: number, p: any) => acc + (p.units * p.avgNav), 0);
            mfPortfolio.forEach((p: any) => {
                const weight = (p.units * p.avgNav) / (totalMfValue || 1);
                if (weight > 0.6) {
                    newAlerts.push({
                        id: 'concentration_risk_mf',
                        type: 'WARNING',
                        title: 'Concentration Anomaly',
                        message: 'A single fund constitutes more than 60% of your asset architecture.',
                        impact: 'Diversification Index: CRITICAL'
                    });
                }
            });

            // --- STOCK RISK PROTOCOLS ---
            const totalStockValue = stockPortfolio.reduce((acc: number, p: any) => acc + (p.amount * p.avgPrice), 0);
            stockPortfolio.forEach((p: any) => {
                const weight = (p.amount * p.avgPrice) / (totalStockValue || 1);
                if (weight > 0.7) {
                    newAlerts.push({
                        id: 'stock_concentration',
                        type: 'WARNING',
                        title: 'Asset Siloing Detected',
                        message: `Concentration in ${p.symbol} exceeds 70% of your equity portfolio. This creates single-point failure risks.`,
                        impact: 'Systemic Vulnerability: HIGH'
                    });
                }
            });

            if (stockPortfolio.some((p: any) => p.symbol.includes('USDT')) && balance < 50000) {
                newAlerts.push({
                    id: 'crypto_buffer_low',
                    type: 'NEURAL',
                    title: 'Volatility Buffer Depleted',
                    message: 'Maintaining Crypto positions without adequate liquid cushioning is suboptimal during flash-crashes.',
                    impact: 'Safety Margin: SUBOPTIMAL'
                });
            }

            // --- GENERAL INTELLIGENCE ---
            if (balance > 250000 && mfPortfolio.length === 0) {
                newAlerts.push({
                    id: 'idle_capital',
                    type: 'NEURAL',
                    title: 'Idle Capital Inefficiency',
                    message: 'Large liquid balance detected without yield-generating asset allocation.',
                    impact: 'Opportunity Cost: ₹120/Day'
                });
            }

            setAlerts(newAlerts);
        };

        checkRisk();
        const interval = setInterval(checkRisk, 5000); // Poll risk every 5s
        return () => clearInterval(interval);
    }, [user]);

    if (alerts.length === 0) return null;

    return (
        <div className="fixed bottom-10 right-10 z-[100] w-[400px] flex flex-col gap-4 pointer-events-none">
            <AnimatePresence>
                {alerts.map((alert, idx) => (
                    <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, x: 50, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 20, scale: 0.9 }}
                        transition={{ delay: idx * 0.1 }}
                        className="pointer-events-auto group"
                    >
                        <div className={`relative overflow-hidden rounded-[2rem] border backdrop-blur-3xl p-6 shadow-3xl transition-all duration-500 hover:scale-[1.02] ${alert.type === 'CRITICAL'
                            ? 'bg-rose-500/10 border-rose-500/30'
                            : alert.type === 'WARNING'
                                ? 'bg-amber-500/10 border-amber-500/30'
                                : 'bg-cyan-500/10 border-cyan-500/30'
                            }`}>
                            {/* Animated Background Pulse */}
                            <div className={`absolute top-0 right-0 w-32 h-32 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2 opacity-20 animate-pulse ${alert.type === 'CRITICAL' ? 'bg-rose-500' : alert.type === 'WARNING' ? 'bg-amber-500' : 'bg-cyan-500'
                                }`} />

                            <div className="relative z-10">
                                <div className="flex justify-between items-start mb-3">
                                    <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${alert.type === 'CRITICAL'
                                        ? 'bg-rose-500/20 text-rose-500 border-rose-500/20'
                                        : alert.type === 'WARNING'
                                            ? 'bg-amber-500/20 text-amber-500 border-amber-500/20'
                                            : 'bg-cyan-500/20 text-cyan-500 border-cyan-500/20'
                                        }`}>
                                        {alert.type} ALERT
                                    </div>
                                    <button
                                        onClick={() => setAlerts(prev => prev.filter(a => a.id !== alert.id))}
                                        className="text-white/20 hover:text-white transition-colors"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                                <h4 className="text-white font-black text-sm uppercase tracking-tight mb-2 italic">{alert.title}</h4>
                                <p className="text-slate-400 text-[11px] font-medium leading-relaxed mb-4">
                                    {alert.message}
                                </p>
                                <div className={`text-[10px] font-black uppercase tracking-widest ${alert.type === 'CRITICAL' ? 'text-rose-400' : alert.type === 'WARNING' ? 'text-amber-400' : 'text-cyan-400'
                                    }`}>
                                    {alert.impact}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
