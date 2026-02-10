'use client';

import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';

// Mock data store
const stockData: Record<string, any> = {
    tesla: { name: 'Tesla Inc.', ticker: 'TSLA', price: 248.20, description: 'Tesla designs and manufactures electric vehicles, battery energy storage from home to grid-scale, solar panels and solar roof tiles.', sector: 'Automotive', marketCap: '780B' },
    apple: { name: 'Apple Inc.', ticker: 'AAPL', price: 189.10, description: 'Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories.', sector: 'Technology', marketCap: '2.9T' },
    bitcoin: { name: 'Bitcoin', ticker: 'BTC', price: 43200, description: 'Bitcoin is a decentralized digital currency, without a central bank or single administrator.', sector: 'Crypto', marketCap: '850B' },
    nvidia: { name: 'NVIDIA Corp.', ticker: 'NVDA', price: 485.00, description: 'NVIDIA Corporation focuses on personal computer graphics, graphics processing units, and also on artificial intelligence.', sector: 'Semiconductors', marketCap: '1.2T' },
    google: { name: 'Alphabet Inc.', ticker: 'GOOGL', price: 140.50, description: 'Alphabet is a collection of businesses — the largest of which is Google.', sector: 'Technology', marketCap: '1.7T' },
};

export default function StockDetail() {
    const params = useParams();
    const id = typeof params.id === 'string' ? params.id : '';
    const stock = stockData[id];

    if (!stock) {
        return (
            <div className="min-h-screen bg-[#050B14] text-white flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-4xl font-bold mb-4">Stock Not Found</h1>
                    <Link href="/dashboard" className="text-cyan-400 hover:underline">Back to Dashboard</Link>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#050B14] text-white pt-24 px-6">
            <div className="max-w-4xl mx-auto">
                <Link href="/dashboard" className="text-gray-400 hover:text-white mb-8 inline-block">← Back to Dashboard</Link>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[#0B1625] border border-[#1E2A3A] rounded-2xl p-8 shadow-xl"
                >
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h1 className="text-5xl font-bold mb-2">{stock.ticker}</h1>
                            <p className="text-xl text-gray-400">{stock.name}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-4xl font-mono text-cyan-400">${stock.price.toFixed(2)}</p>
                            <span className="inline-block mt-2 px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">
                                Market Open
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8 border-y border-[#1E2A3A] py-8">
                        <div>
                            <p className="text-gray-500 text-sm">Market Cap</p>
                            <p className="font-semibold text-lg">{stock.marketCap}</p>
                        </div>
                        <div>
                            <p className="text-gray-500 text-sm">Sector</p>
                            <p className="font-semibold text-lg">{stock.sector}</p>
                        </div>
                        <div>
                            <p className="text-gray-500 text-sm">Volume</p>
                            <p className="font-semibold text-lg">24.5M</p>
                        </div>
                        <div>
                            <p className="text-gray-500 text-sm">P/E Ratio</p>
                            <p className="font-semibold text-lg">35.2</p>
                        </div>
                    </div>

                    <div className="mb-8">
                        <h3 className="text-xl font-bold mb-4">About</h3>
                        <p className="text-gray-300 leading-relaxed">{stock.description}</p>
                    </div>

                    <div className="flex gap-4">
                        <button className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-4 rounded-xl transition-colors">
                            Buy {stock.ticker}
                        </button>
                        <button className="flex-1 bg-[#1E2A3A] hover:bg-[#2A3B4F] text-white font-bold py-4 rounded-xl transition-colors">
                            Add to Watchlist
                        </button>
                    </div>
                </motion.div>
            </div>
        </main>
    );
}
