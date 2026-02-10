'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

export type Candle = {
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
};

export default function CandleChart({ symbol, data }: { symbol: string, data: Candle[] }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const [dimensions, setDimensions] = useState({ w: 0, h: 0 });

    // Viewport State
    const [zoom, setZoom] = useState(60);
    const [offset, setOffset] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, offset: 0 });

    // Handle Resize
    useEffect(() => {
        const handleResize = () => {
            if (containerRef.current) {
                setDimensions({ w: containerRef.current.clientWidth, h: containerRef.current.clientHeight });
            }
        };
        window.addEventListener('resize', handleResize);
        handleResize();
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Constants
    const SIDE_AXIS_WIDTH = 60;
    const BOTTOM_AXIS_HEIGHT = 30;

    // Zoom/Pan Interactions 
    const handleWheel = (e: React.WheelEvent) => {
        if (!data || data.length < 2) return;
        e.preventDefault();
        e.stopPropagation();
        const zoomSpeed = Math.max(1, Math.floor(zoom * 0.1));
        const newZoom = e.deltaY < 0
            ? Math.max(10, zoom - zoomSpeed)
            : Math.min(data.length - 1, zoom + zoomSpeed);
        setZoom(newZoom);
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        if (!data || data.length === 0) return;
        setIsDragging(true);
        setDragStart({ x: e.clientX, offset });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!data || data.length === 0) return;
        if (isDragging) {
            const deltaX = e.clientX - dragStart.x;
            const candleDelta = Math.floor(deltaX / 10);
            const newOffset = Math.max(0, Math.min(data.length - zoom, dragStart.offset + candleDelta));
            setOffset(newOffset);
        }
        drawChart(e);
    };

    const handleMouseUp = () => { setIsDragging(false); };

    // Keep track of mouse for redrawing
    const mouseRef = useRef<React.MouseEvent | null>(null);
    const handleChartMouseMove = (e: React.MouseEvent) => {
        mouseRef.current = e;
        handleMouseMove(e);
    };
    const handleChartMouseLeave = () => {
        mouseRef.current = null;
        handleMouseUp();
        drawChart(undefined);
    };

    // 4. Drawing Logic
    const drawChart = useCallback((mouseEvent?: React.MouseEvent) => {
        const canvas = canvasRef.current;
        if (!canvas || dimensions.w === 0 || !data || data.length === 0) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // High DPI
        const dpr = window.devicePixelRatio || 1;
        canvas.width = dimensions.w * dpr;
        canvas.height = dimensions.h * dpr;
        ctx.scale(dpr, dpr);

        const w = dimensions.w;
        const h = dimensions.h;

        // Clear
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#0B1625';
        ctx.fillRect(0, 0, w, h);

        // Viewport Data
        const startIndex = Math.max(0, data.length - zoom - offset);
        const endIndex = Math.min(data.length, startIndex + zoom);
        const visibleCandles = data.slice(startIndex, endIndex).filter(c => !!c); // Extra safety

        if (visibleCandles.length === 0) return;

        // Areas
        const chartW = w - SIDE_AXIS_WIDTH;
        const chartH = h - BOTTOM_AXIS_HEIGHT - 20; // Extra padding
        const volHeight = chartH * 0.15; // Volume takes bottom 15%

        // Ranges - use fallback for safety
        const lows = visibleCandles.map(c => c.low).filter(v => typeof v === 'number' && !isNaN(v));
        const highs = visibleCandles.map(c => c.high).filter(v => typeof v === 'number' && !isNaN(v));

        const minPrice = lows.length > 0 ? Math.min(...lows) : 0;
        const maxPrice = highs.length > 0 ? Math.max(...highs) : 100;

        const rangeY = Math.max(0.0001, maxPrice - minPrice);
        const paddingY = rangeY * 0.15; // More breathing room
        const minY = minPrice - paddingY;
        const maxY = maxPrice + paddingY;

        const vols = visibleCandles.map(c => c.volume).filter(v => typeof v === 'number' && !isNaN(v));
        const maxVol = vols.length > 0 ? Math.max(...vols) : 1;

        // Transforms
        const getX = (i: number) => (i / visibleCandles.length) * chartW;
        const getY = (price: number) => {
            const val = chartH - ((price - minY) / (maxY - minY)) * chartH;
            return isNaN(val) ? 0 : val;
        };
        const getPriceFromY = (y: number) => maxY - (y / chartH) * (maxY - minY);
        const candleWidth = (chartW / visibleCandles.length) * 0.7; // Thinner for pro look

        // --- DRAW GRID & MA ---
        ctx.strokeStyle = '#1E2A3A';
        ctx.lineWidth = 1;

        // Time Grid
        const gridStep = Math.max(1, Math.floor(visibleCandles.length / 5));
        for (let i = 0; i < visibleCandles.length; i += gridStep) {
            const candle = visibleCandles[i];
            if (!candle) continue;

            const x = getX(i) + candleWidth / 2;
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, chartH); ctx.stroke();

            // Date Label
            const date = new Date(candle.time || Date.now());
            const timeStr = `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
            ctx.fillStyle = '#64748b';
            ctx.font = '10px sans-serif';
            ctx.fillText(timeStr, x - 10, h - 10);
        }

        // Price Grid
        for (let i = 0; i <= 6; i++) {
            const y = (chartH / 6) * i;
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(chartW, y); ctx.stroke();

            const price = getPriceFromY(y);
            ctx.fillStyle = '#64748b';
            if (!isNaN(price)) {
                ctx.fillText(price.toFixed(2), chartW + 8, y + 3);
            }
        }

        // --- DRAW VOLUME BARS ---
        visibleCandles.forEach((c, i) => {
            if (!c || typeof c.volume !== 'number') return;
            const x = getX(i);
            const vh = (c.volume / maxVol) * volHeight;
            const vy = chartH - vh;

            const isBull = c.close >= c.open;
            ctx.fillStyle = isBull ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)'; // Transparent bars
            ctx.fillRect(x, vy, candleWidth, vh);
        });

        // --- DRAW CANDLES ---
        visibleCandles.forEach((c, i) => {
            if (!c) return;
            const x = getX(i);
            const centerX = x + candleWidth / 2;
            const yOpen = getY(c.open);
            const yClose = getY(c.close);
            const yHigh = getY(c.high);
            const yLow = getY(c.low);

            const isBull = c.close >= c.open;
            const color = isBull ? '#22c55e' : '#ef4444';

            ctx.strokeStyle = color;
            ctx.fillStyle = color;

            // Wick
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(centerX, yHigh); ctx.lineTo(centerX, yLow); ctx.stroke();

            // Body
            const bodyH = Math.max(Math.abs(yClose - yOpen), 1);
            ctx.fillRect(x, Math.min(yOpen, yClose), candleWidth, bodyH);
        });

        // --- DRAW MA-10 line (Simple Moving Average) ---
        ctx.strokeStyle = '#f59e0b'; // Amber-500
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        let startedMa = false;
        visibleCandles.forEach((c, i) => {
            if (i < 5) return; // Simple smoothing start

            let sum = 0;
            const period = 10;
            const count = Math.min(i + 1, period);
            let valid = true;
            for (let k = 0; k < count; k++) {
                const val = visibleCandles[i - k]?.close;
                if (typeof val !== 'number') { valid = false; break; }
                sum += val;
            }
            if (!valid) return;

            const ma = sum / count;
            const y = getY(ma);
            const x = getX(i) + candleWidth / 2;

            if (!startedMa) { ctx.moveTo(x, y); startedMa = true; }
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // --- CURRENT PRICE LINE ---
        if (offset === 0 && visibleCandles.length > 0) {
            const lastCandle = visibleCandles[visibleCandles.length - 1];
            if (lastCandle && typeof lastCandle.close === 'number' && !isNaN(lastCandle.close)) {
                const lastY = getY(lastCandle.close);

                ctx.strokeStyle = '#06b6d4';
                ctx.setLineDash([2, 4]); // Wider dash
                ctx.beginPath(); ctx.moveTo(0, lastY); ctx.lineTo(chartW, lastY); ctx.stroke();
                ctx.setLineDash([]);

                // Price Tag
                ctx.fillStyle = '#06b6d4';
                ctx.fillRect(chartW, lastY - 11, SIDE_AXIS_WIDTH, 22);
                ctx.fillStyle = '#000';
                ctx.font = 'bold 11px sans-serif';
                ctx.fillText(lastCandle.close.toFixed(2), chartW + 6, lastY + 4);
            }
        }

        // --- CROSSHAIR ---
        if (mouseEvent && !isDragging) {
            const rect = canvas.getBoundingClientRect();
            const mx = mouseEvent.clientX - rect.left;
            const my = mouseEvent.clientY - rect.top;

            if (mx >= 0 && mx < chartW && my >= 0 && my < chartH) {
                // Lines
                ctx.strokeStyle = 'rgba(255,255,255,0.4)';
                ctx.setLineDash([4, 4]);
                ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx, chartH); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(0, my); ctx.lineTo(chartW, my); ctx.stroke();
                ctx.setLineDash([]);

                // Labels
                const price = getPriceFromY(my);
                ctx.fillStyle = '#334155';
                ctx.fillRect(chartW, my - 10, SIDE_AXIS_WIDTH, 20);
                ctx.fillStyle = '#fff';
                if (!isNaN(price)) {
                    ctx.fillText(price.toFixed(2), chartW + 8, my + 4);
                }

                const candleIdx = Math.floor((mx / chartW) * visibleCandles.length);
                const target = visibleCandles[Math.max(0, Math.min(candleIdx, visibleCandles.length - 1))];

                if (target && typeof target.close === 'number' && !isNaN(target.close)) {
                    // Info Box Top Left
                    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
                    ctx.fillRect(10, 10, 320, 24);
                    ctx.strokeStyle = '#334155';
                    ctx.strokeRect(10, 10, 320, 24);

                    ctx.font = '11px monospace';
                    ctx.fillStyle = '#94a3b8';
                    ctx.fillText(`O:`, 20, 26);
                    ctx.fillStyle = target.open > target.close ? '#ef4444' : '#22c55e';
                    ctx.fillText((target.open || 0).toFixed(2), 35, 26);

                    ctx.fillStyle = '#94a3b8';
                    ctx.fillText(`H:`, 85, 26);
                    ctx.fillStyle = '#fff';
                    ctx.fillText((target.high || 0).toFixed(2), 100, 26);

                    ctx.fillStyle = '#94a3b8';
                    ctx.fillText(`L:`, 150, 26);
                    ctx.fillStyle = '#fff';
                    ctx.fillText((target.low || 0).toFixed(2), 165, 26);

                    ctx.fillStyle = '#94a3b8';
                    ctx.fillText(`C:`, 215, 26);
                    ctx.fillStyle = target.close >= (target.open || 0) ? '#22c55e' : '#ef4444';
                    ctx.fillText(target.close.toFixed(2), 230, 26);

                    ctx.fillStyle = '#f59e0b';
                    ctx.fillText(`Vol:${target.volume || 0}`, 280, 26);
                }
            }
        }

    }, [dimensions, data, zoom, offset, isDragging]);

    // Redraw when dependencies change
    useEffect(() => { drawChart(mouseRef.current || undefined); }, [drawChart, data]);

    return (
        <div
            ref={containerRef}
            className="w-full h-full bg-[#0B1625] rounded-xl overflow-hidden relative select-none touch-none overscroll-none"
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleChartMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleChartMouseLeave}
        >
            <canvas ref={canvasRef} className="w-full h-full block cursor-crosshair" />
            <div className="absolute top-10 left-4 pointer-events-none opacity-10">
                <div className="text-6xl font-black text-white">{symbol}</div>
            </div>
            <div className="absolute bottom-4 left-4 text-xs text-gray-500 pointer-events-none">
                Zoom: {zoom} • Pan: {offset} • MA(10): <span className="text-amber-500">Amber Line</span>
            </div>
        </div>
    );
}
