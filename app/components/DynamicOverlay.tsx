'use client';

import dynamic from 'next/dynamic';

const MarketGuardian = dynamic(() => import('./Chatbot'), { ssr: false });
const NeuralGuardian = dynamic(() => import('./NeuralGuardian'), { ssr: false });

export default function DynamicOverlay() {
    return (
        <>
            <MarketGuardian />
            <NeuralGuardian />
        </>
    );
}
