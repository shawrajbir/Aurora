'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';

const problems = [
    {
        id: 1,
        title: 'The FOMO Trap',
        scenario: 'Bitcoin just jumped 15% in an hour. Everyone on Twitter is saying "TO THE MOON!". You feel urged to buy immediately.',
        danger: 'Buying at the peak often leads to immediate losses when the hype dies down.',
        solution: 'Wait for a pullback. Never buy green candles. Set a limit order below the current price.',
        difficulty: 'Easy',
    },
    {
        id: 2,
        title: 'Panic Selling',
        scenario: 'The market drops 10% overnight due to bad news. Your portfolio is bleeding red. You thinking about selling everything to save what is left.',
        danger: 'Selling at the bottom locks in your losses. Markets often recover.',
        solution: 'Zoom out. Check the fundamentals. If the company is strong, treat the dip as a discount.',
        difficulty: 'Medium',
    },
    {
        id: 3,
        title: 'Over-Leverage',
        scenario: 'You are confident in a trade. You decide to use 10x leverage to maximize your profits.',
        danger: 'A small 10% move against you will liquidate your ENTIRE account.',
        solution: 'Never risk more than 1-2% of your portfolio on a single trade. Avoid leverage until experienced.',
        difficulty: 'Hard',
    },
    {
        id: 4,
        title: 'The Revenge Trade',
        scenario: 'You just lost $500 on a trade. You are angry and want to make it back immediately by doubling your bet.',
        danger: 'Emotional trading leads to poor decisions and larger losses (the death spiral).',
        solution: 'Walk away. Close the charts. Accept the loss as a lesson fee. Come back tomorrow with a clear head.',
        difficulty: 'Hard',
    },
    {
        id: 5,
        title: 'Ignoring Stop Losses',
        scenario: 'The stock price hits your stop loss, but you think "it will bounce back" so you remove the stop.',
        danger: 'Small losses turn into catastrophic losses. You lose capital preservation.',
        solution: 'Set your stop loss BEFORE you enter the trade. Respect it religiously. It is your insurance policy.',
        difficulty: 'Medium',
    }
];

const videos = [
    {
        id: 'basics',
        title: 'Stock Market Basics',
        url: 'https://www.youtube.com/embed/p7HKvqRI_Bo?si=1',
        description: 'Understand how the stock market works, what shares are, and how prices move.'
    },
    {
        id: 'candlesticks',
        title: 'Candlestick Patterns',
        url: 'https://www.youtube.com/embed/C327lZpT28Y',
        description: 'Learn to read price action like a pro using Japanese candlesticks.'
    },
    {
        id: 'risk',
        title: 'Risk Management',
        url: 'https://www.youtube.com/embed/L7G0OfJUON8?si=1',
        description: 'The #1 rule of trading: How to preserve your capital and size your bets.'
    }
];

export default function LearnPage() {
    const [activeProblem, setActiveProblem] = useState<number | null>(null);

    return (
        <main className="min-h-screen bg-[#050B14] text-white pt-24 px-6 md:px-12 pb-24">
            <div className="max-w-4xl mx-auto text-center mb-16">
                <h1 className="text-5xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600">
                    Trading Tutorial
                </h1>
                <p className="text-xl text-gray-400">
                    Master the psychological and technical traps of the market before risking real money.
                </p>
            </div>

            {/* VIDEO SECTION */}
            <section className="max-w-6xl mx-auto mb-24">
                <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
                    <span className="text-red-500">▶</span> Video Tutorials
                </h2>
                <div className="grid md:grid-cols-3 gap-8">
                    {videos.map((video) => (
                        <motion.div
                            key={video.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="bg-[#0B1625] rounded-xl overflow-hidden border border-[#1E2A3A] hover:border-cyan-500/50 transition-colors group"
                        >
                            <div className="relative pt-[56.25%] bg-black">
                                <iframe
                                    src={video.url}
                                    title={video.title}
                                    className="absolute top-0 left-0 w-full h-full"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                ></iframe>
                            </div>
                            <div className="p-6">
                                <h3 className="text-xl font-bold mb-2 group-hover:text-cyan-400 transition-colors">{video.title}</h3>
                                <p className="text-gray-400 text-sm">{video.description}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* SCENARIO SECTION */}
            <section className="max-w-5xl mx-auto">
                <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
                    <span className="text-yellow-500">⚡</span> Real-Time Scenarios
                </h2>
                <div className="grid gap-8">
                    {problems.map((p) => (
                        <motion.div
                            key={p.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className={`cursor-pointer border transition-all duration-300 rounded-2xl overflow-hidden ${activeProblem === p.id
                                ? 'bg-[#0B1625] border-cyan-500 shadow-[0_0_30px_rgba(6,182,212,0.15)] transform scale-[1.02]'
                                : 'bg-[#0B1625]/50 border-[#1E2A3A] hover:bg-[#0B1625]'
                                }`}
                            onClick={() => setActiveProblem(activeProblem === p.id ? null : p.id)}
                        >
                            <div className="p-8 flex items-start gap-6">
                                <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${p.difficulty === 'Easy' ? 'bg-green-500/20 text-green-400' :
                                    p.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                        'bg-red-500/20 text-red-400'
                                    }`}>
                                    {p.id}
                                </div>

                                <div className="flex-grow">
                                    <div className="flex justify-between items-center mb-2">
                                        <h3 className="text-2xl font-bold">{p.title}</h3>
                                        <span className={`text-xs px-3 py-1 rounded-full uppercase tracking-wider font-bold ${p.difficulty === 'Easy' ? 'bg-green-500/10 text-green-400' :
                                            p.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-400' :
                                                'bg-red-500/10 text-red-400'
                                            }`}>
                                            {p.difficulty}
                                        </span>
                                    </div>

                                    <p className="text-gray-300 text-lg mb-4">{p.scenario}</p>

                                    <motion.div
                                        initial={false}
                                        animate={{ height: activeProblem === p.id ? 'auto' : 0, opacity: activeProblem === p.id ? 1 : 0 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="pt-4 border-t border-[#1E2A3A] grid md:grid-cols-2 gap-8">
                                            <div>
                                                <h4 className="text-red-400 font-bold mb-2 flex items-center gap-2">
                                                    ⚠️ The Danger
                                                </h4>
                                                <p className="text-gray-400 text-sm">{p.danger}</p>
                                            </div>
                                            <div>
                                                <h4 className="text-cyan-400 font-bold mb-2 flex items-center gap-2">
                                                    ✅ The Solution
                                                </h4>
                                                <p className="text-gray-400 text-sm">{p.solution}</p>
                                            </div>
                                        </div>
                                    </motion.div>

                                    {activeProblem !== p.id && (
                                        <p className="text-cyan-500 text-sm mt-4 font-medium animate-pulse">
                                            Click to reveal the solution →
                                        </p>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>
        </main>
    );
}
