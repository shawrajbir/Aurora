/**
 * Request Queue Manager
 * Handles request queuing to prevent server overload during traffic spikes
 */

interface QueuedRequest<T> {
    id: string;
    execute: () => Promise<T>;
    resolve: (value: T) => void;
    reject: (error: Error) => void;
    priority: number;
    timestamp: number;
}

class RequestQueue {
    private queue: QueuedRequest<any>[] = [];
    private processing = false;
    private concurrentLimit: number;
    private activeRequests = 0;
    private requestTimeout: number;

    constructor(concurrentLimit = 10, requestTimeout = 30000) {
        this.concurrentLimit = concurrentLimit;
        this.requestTimeout = requestTimeout;
    }

    async enqueue<T>(
        execute: () => Promise<T>,
        priority = 0
    ): Promise<T> {
        return new Promise((resolve, reject) => {
            const request: QueuedRequest<T> = {
                id: `${Date.now()}-${Math.random()}`,
                execute,
                resolve,
                reject,
                priority,
                timestamp: Date.now(),
            };

            // Insert based on priority (higher priority first)
            const insertIndex = this.queue.findIndex(r => r.priority < priority);
            if (insertIndex === -1) {
                this.queue.push(request);
            } else {
                this.queue.splice(insertIndex, 0, request);
            }

            this.processQueue();
        });
    }

    private async processQueue(): Promise<void> {
        if (this.processing) return;
        this.processing = true;

        while (this.queue.length > 0 && this.activeRequests < this.concurrentLimit) {
            const request = this.queue.shift();
            if (!request) break;

            // Check if request has timed out
            if (Date.now() - request.timestamp > this.requestTimeout) {
                request.reject(new Error('Request timeout'));
                continue;
            }

            this.activeRequests++;
            this.executeRequest(request);
        }

        this.processing = false;
    }

    private async executeRequest<T>(request: QueuedRequest<T>): Promise<void> {
        try {
            const result = await Promise.race([
                request.execute(),
                this.createTimeout(this.requestTimeout),
            ]);
            request.resolve(result as T);
        } catch (error) {
            request.reject(error as Error);
        } finally {
            this.activeRequests--;
            this.processQueue();
        }
    }

    private createTimeout(ms: number): Promise<never> {
        return new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Request timeout')), ms)
        );
    }

    getQueueSize(): number {
        return this.queue.length;
    }

    getActiveRequests(): number {
        return this.activeRequests;
    }

    clear(): void {
        this.queue.forEach(request =>
            request.reject(new Error('Queue cleared'))
        );
        this.queue = [];
    }
}

// Singleton instance
export const requestQueue = new RequestQueue(10, 30000);

/**
 * Wrap API calls with queue management
 */
export async function queuedFetch<T>(
    url: string,
    options?: RequestInit,
    priority = 0
): Promise<T> {
    return requestQueue.enqueue(async () => {
        const response = await fetch(url, options);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return response.json();
    }, priority);
}
