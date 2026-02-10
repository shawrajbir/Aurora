/**
 * API Response Cache Utility
 * Implements client-side caching for API responses to reduce server load
 */

interface CacheEntry<T> {
    data: T;
    timestamp: number;
    expiresAt: number;
}

class APICache {
    private cache: Map<string, CacheEntry<any>>;
    private readonly DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes

    constructor() {
        this.cache = new Map();

        // Clean up expired entries every minute
        if (typeof window !== 'undefined') {
            setInterval(() => this.cleanup(), 60 * 1000);
        }
    }

    private cleanup(): void {
        const now = Date.now();
        for (const [key, entry] of this.cache.entries()) {
            if (entry.expiresAt < now) {
                this.cache.delete(key);
            }
        }
    }

    set<T>(key: string, data: T, ttl: number = this.DEFAULT_TTL): void {
        const now = Date.now();
        this.cache.set(key, {
            data,
            timestamp: now,
            expiresAt: now + ttl,
        });
    }

    get<T>(key: string): T | null {
        const entry = this.cache.get(key);
        if (!entry) return null;

        const now = Date.now();
        if (entry.expiresAt < now) {
            this.cache.delete(key);
            return null;
        }

        return entry.data as T;
    }

    has(key: string): boolean {
        const entry = this.cache.get(key);
        if (!entry) return false;

        const now = Date.now();
        if (entry.expiresAt < now) {
            this.cache.delete(key);
            return false;
        }

        return true;
    }

    invalidate(pattern?: string): void {
        if (!pattern) {
            this.cache.clear();
            return;
        }

        for (const key of this.cache.keys()) {
            if (key.includes(pattern)) {
                this.cache.delete(key);
            }
        }
    }

    clear(): void {
        this.cache.clear();
    }
}

export const apiCache = new APICache();

/**
 * Fetch with automatic caching and retry logic
 */
export interface FetchOptions extends Omit<RequestInit, 'cache'> {
    useCache?: boolean;
    cacheTTL?: number;
    retries?: number;
    retryDelay?: number;
}

export async function fetchWithCache<T>(
    url: string,
    options: FetchOptions = {}
): Promise<T> {
    const {
        useCache = true,
        cacheTTL,
        retries = 3,
        retryDelay = 1000,
        ...fetchOptions
    } = options;

    // Check cache first (only for GET requests)
    if (useCache && (!fetchOptions.method || fetchOptions.method === 'GET')) {
        const cached = apiCache.get<T>(url);
        if (cached) {
            return cached;
        }
    }

    // Retry logic
    let lastError: Error | null = null;
    for (let attempt = 0; attempt < retries; attempt++) {
        try {
            const response = await fetch(url, fetchOptions);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();

            // Cache successful GET requests
            if (useCache && (!fetchOptions.method || fetchOptions.method === 'GET')) {
                apiCache.set(url, data, cacheTTL);
            }

            return data;

        } catch (error) {
            lastError = error as Error;

            // Don't retry on client errors (4xx)
            if (error instanceof Error && error.message.includes('HTTP 4')) {
                throw error;
            }

            // Wait before retrying (exponential backoff)
            if (attempt < retries - 1) {
                await new Promise(resolve =>
                    setTimeout(resolve, retryDelay * Math.pow(2, attempt))
                );
            }
        }
    }

    throw lastError || new Error('Request failed');
}
