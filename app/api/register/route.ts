import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/database';
import { authRateLimit } from '@/lib/rateLimit';
import { logger } from '@/lib/logger';

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
    const startTime = Date.now();

    try {
        // Rate limiting
        const rateLimitResult = await authRateLimit(request);
        if (!rateLimitResult.success) {
            logger.warn('Rate limit exceeded for registration attempt', {
                ip: request.headers.get('x-forwarded-for') || 'unknown',
            });
            return NextResponse.json(
                { error: rateLimitResult.error },
                { status: 429, headers: { 'Retry-After': '900' } }
            );
        }

        // Parse request body
        const body = await request.json();
        const { email, password, name } = body;

        // Comprehensive validation
        if (!email || !password || !name) {
            return NextResponse.json(
                { error: 'All fields are required' },
                { status: 400 }
            );
        }

        if (!EMAIL_REGEX.test(email)) {
            return NextResponse.json(
                { error: 'Invalid email format' },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { error: 'Password must be at least 6 characters long' },
                { status: 400 }
            );
        }

        if (name.trim().length < 2) {
            return NextResponse.json(
                { error: 'Name must be at least 2 characters long' },
                { status: 400 }
            );
        }

        // Create user with performance monitoring
        const db = getDatabase();

        try {
            const newUser = await logger.measurePerformance(
                'register:createUser',
                () => db.createUser({ email: email.toLowerCase(), password, name: name.trim() })
            );

            const duration = Date.now() - startTime;
            logger.logRequest('POST', '/api/register', 201, duration);
            logger.info('New user registered', { email, userId: newUser.id });

            return NextResponse.json({
                message: 'User registered successfully',
                user: {
                    id: newUser.id,
                    email: newUser.email,
                    name: newUser.name,
                },
            }, { status: 201 });

        } catch (err: any) {
            if (err.message === 'User already exists') {
                logger.info('Registration attempt with existing email', { email });
                return NextResponse.json(
                    { error: 'User already exists' },
                    { status: 409 }
                );
            }
            throw err;
        }

    } catch (error) {
        const duration = Date.now() - startTime;
        logger.error('Registration error', error as Error, {
            path: '/api/register',
            duration,
        });

        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}

