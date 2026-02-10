/**
 * Rate Limiting Middleware
 * Prevents API abuse by limiting requests per IP address
 */

interface RateLimitStore {
    [key: string]: {
        count: number;
        resetTime: number;
    };
}

const store: RateLimitStore = {};

export interface RateLimitConfig {
    maxRequests?: number;
    windowMs?: number;
}

export function rateLimit(config: RateLimitConfig = {}) {
    const maxRequests = config.maxRequests || 100; // requests per window
    const windowMs = config.windowMs || 15 * 60 * 1000; // 15 minutes

    return async (request: Request): Promise<{ success: boolean; error?: string }> => {
        // Get IP address from request
        const ip = request.headers.get('x-forwarded-for') ||
            request.headers.get('x-real-ip') ||
            'unknown';

        const now = Date.now();
        const key = `ratelimit:${ip}`;

        // Clean up expired entries periodically
        if (Math.random() < 0.01) { // 1% chance to cleanup
            Object.keys(store).forEach(k => {
                if (store[k].resetTime < now) {
                    delete store[k];
                }
            });
        }

        // Initialize or get existing record
        if (!store[key] || store[key].resetTime < now) {
            store[key] = {
                count: 1,
                resetTime: now + windowMs,
            };
            return { success: true };
        }

        // Increment counter
        store[key].count++;

        // Check if limit exceeded
        if (store[key].count > maxRequests) {
            const retryAfter = Math.ceil((store[key].resetTime - now) / 1000);
            return {
                success: false,
                error: `Too many requests. Please try again in ${retryAfter} seconds.`,
            };
        }

        return { success: true };
    };
}

// Specific rate limiters for different endpoints
export const authRateLimit = rateLimit({
    maxRequests: 5, // 5 login/register attempts
    windowMs: 15 * 60 * 1000, // per 15 minutes
});

export const apiRateLimit = rateLimit({
    maxRequests: 100, // 100 API calls
    windowMs: 15 * 60 * 1000, // per 15 minutes
});
