/**
 * Performance Monitoring Middleware
 * Tracks API performance and identifies bottlenecks
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

interface PerformanceMetrics {
    path: string;
    method: string;
    duration: number;
    status: number;
    timestamp: number;
}

class PerformanceMonitor {
    private metrics: PerformanceMetrics[] = [];
    private readonly MAX_METRICS = 1000;

    addMetric(metric: PerformanceMetrics): void {
        this.metrics.push(metric);

        // Keep only last MAX_METRICS entries
        if (this.metrics.length > this.MAX_METRICS) {
            this.metrics.shift();
        }

        // Log slow requests
        if (metric.duration > 1000) {
            console.warn(`Slow request detected: ${metric.method} ${metric.path} took ${metric.duration}ms`);
        }
    }

    getMetrics(path?: string): PerformanceMetrics[] {
        if (path) {
            return this.metrics.filter(m => m.path === path);
        }
        return this.metrics;
    }

    getAverageResponseTime(path?: string): number {
        const relevantMetrics = path
            ? this.metrics.filter(m => m.path === path)
            : this.metrics;

        if (relevantMetrics.length === 0) return 0;

        const total = relevantMetrics.reduce((sum, m) => sum + m.duration, 0);
        return total / relevantMetrics.length;
    }

    getSlowestEndpoints(limit = 10): { path: string; avgDuration: number }[] {
        const pathMetrics = new Map<string, number[]>();

        this.metrics.forEach(m => {
            if (!pathMetrics.has(m.path)) {
                pathMetrics.set(m.path, []);
            }
            pathMetrics.get(m.path)!.push(m.duration);
        });

        return Array.from(pathMetrics.entries())
            .map(([path, durations]) => ({
                path,
                avgDuration: durations.reduce((a, b) => a + b, 0) / durations.length,
            }))
            .sort((a, b) => b.avgDuration - a.avgDuration)
            .slice(0, limit);
    }

    clear(): void {
        this.metrics = [];
    }
}

export const performanceMonitor = new PerformanceMonitor();

/**
 * Middleware to track performance
 * Note: This is a utility, actual Next.js middleware should be in middleware.ts
 */
export function withPerformanceTracking(
    handler: (request: NextRequest) => Promise<NextResponse>
) {
    return async (request: NextRequest): Promise<NextResponse> => {
        const startTime = Date.now();
        const path = new URL(request.url).pathname;
        const method = request.method;

        try {
            const response = await handler(request);
            const duration = Date.now() - startTime;

            performanceMonitor.addMetric({
                path,
                method,
                duration,
                status: response.status,
                timestamp: startTime,
            });

            // Add performance headers
            response.headers.set('X-Response-Time', `${duration}ms`);

            return response;
        } catch (error) {
            const duration = Date.now() - startTime;

            performanceMonitor.addMetric({
                path,
                method,
                duration,
                status: 500,
                timestamp: startTime,
            });

            throw error;
        }
    };
}
