import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/database';
import { authRateLimit } from '@/lib/rateLimit';
import { logger } from '@/lib/logger';

export async function POST(request: Request) {
    const startTime = Date.now();

    try {
        // Rate limiting
        const rateLimitResult = await authRateLimit(request);
        if (!rateLimitResult.success) {
            logger.warn('Rate limit exceeded for login attempt', {
                ip: request.headers.get('x-forwarded-for') || 'unknown',
            });
            return NextResponse.json(
                { error: rateLimitResult.error },
                { status: 429, headers: { 'Retry-After': '900' } }
            );
        }

        // Parse request body
        const body = await request.json();
        const { email, password } = body;

        // Validation
        if (!email || !password) {
            return NextResponse.json(
                { error: 'Email and password are required' },
                { status: 400 }
            );
        }

        // Database lookup with performance monitoring
        const db = getDatabase();
        const user = await logger.measurePerformance(
            'login:getUserByEmail',
            () => db.getUserByEmail(email)
        );

        // Authentication check
        if (!user || user.password !== password) {
            logger.info('Failed login attempt', { email });
            return NextResponse.json(
                { error: 'Invalid email or password' },
                { status: 401 }
            );
        }

        // Success
        const duration = Date.now() - startTime;
        logger.logRequest('POST', '/api/login', 200, duration);
        logger.info('Successful login', { email, userId: user.id });

        return NextResponse.json({
            message: 'Login successful',
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            },
        });

    } catch (error) {
        const duration = Date.now() - startTime;
        logger.error('Login error', error as Error, {
            path: '/api/login',
            duration,
        });

        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}
