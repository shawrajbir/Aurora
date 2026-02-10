/**
 * API Health Check Endpoint
 * Monitors system health and database connectivity
 */

import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/database';
import { logger } from '@/lib/logger';

export async function GET() {
    try {
        const db = getDatabase();
        const isHealthy = await db.healthCheck();

        if (!isHealthy) {
            logger.error('Health check failed: Database not accessible');
            return NextResponse.json(
                {
                    status: 'unhealthy',
                    database: 'disconnected',
                    timestamp: new Date().toISOString(),
                },
                { status: 503 }
            );
        }

        return NextResponse.json({
            status: 'healthy',
            database: 'connected',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
        });

    } catch (error) {
        logger.error('Health check error', error as Error);
        return NextResponse.json(
            {
                status: 'error',
                timestamp: new Date().toISOString(),
            },
            { status: 500 }
        );
    }
}
