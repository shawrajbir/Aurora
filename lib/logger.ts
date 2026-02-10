/**
 * Logger utility for production-grade error tracking and monitoring
 */

export enum LogLevel {
    DEBUG = 'DEBUG',
    INFO = 'INFO',
    WARN = 'WARN',
    ERROR = 'ERROR',
    CRITICAL = 'CRITICAL',
}

interface LogEntry {
    level: LogLevel;
    message: string;
    timestamp: string;
    context?: any;
    stack?: string;
}

class Logger {
    private isDevelopment: boolean;

    constructor() {
        this.isDevelopment = process.env.NODE_ENV !== 'production';
    }

    private formatLog(entry: LogEntry): string {
        const { level, message, timestamp, context, stack } = entry;
        let log = `[${timestamp}] [${level}] ${message}`;

        if (context) {
            log += `\nContext: ${JSON.stringify(context, null, 2)}`;
        }

        if (stack) {
            log += `\nStack: ${stack}`;
        }

        return log;
    }

    private log(level: LogLevel, message: string, context?: any, error?: Error): void {
        const entry: LogEntry = {
            level,
            message,
            timestamp: new Date().toISOString(),
            context,
            stack: error?.stack,
        };

        const formattedLog = this.formatLog(entry);

        // Console output (development)
        if (this.isDevelopment) {
            switch (level) {
                case LogLevel.DEBUG:
                case LogLevel.INFO:
                    console.log(formattedLog);
                    break;
                case LogLevel.WARN:
                    console.warn(formattedLog);
                    break;
                case LogLevel.ERROR:
                case LogLevel.CRITICAL:
                    console.error(formattedLog);
                    break;
            }
        }

        // In production, you would send to a logging service like:
        // - Sentry
        // - LogRocket
        // - DataDog
        // - CloudWatch
        // - ELK Stack
        if (!this.isDevelopment && (level === LogLevel.ERROR || level === LogLevel.CRITICAL)) {
            // Example: Send to external logging service
            // this.sendToLoggingService(entry);
        }
    }

    debug(message: string, context?: any): void {
        this.log(LogLevel.DEBUG, message, context);
    }

    info(message: string, context?: any): void {
        this.log(LogLevel.INFO, message, context);
    }

    warn(message: string, context?: any): void {
        this.log(LogLevel.WARN, message, context);
    }

    error(message: string, error?: Error, context?: any): void {
        this.log(LogLevel.ERROR, message, context, error);
    }

    critical(message: string, error?: Error, context?: any): void {
        this.log(LogLevel.CRITICAL, message, context, error);
    }

    // API request logger
    logRequest(method: string, path: string, statusCode: number, duration: number): void {
        this.info(`${method} ${path} - ${statusCode} (${duration}ms)`);
    }

    // Performance monitoring
    async measurePerformance<T>(
        operation: string,
        fn: () => Promise<T>
    ): Promise<T> {
        const start = Date.now();
        try {
            const result = await fn();
            const duration = Date.now() - start;

            if (duration > 1000) {
                this.warn(`Slow operation: ${operation} took ${duration}ms`);
            } else {
                this.debug(`${operation} completed in ${duration}ms`);
            }

            return result;
        } catch (error) {
            const duration = Date.now() - start;
            this.error(`${operation} failed after ${duration}ms`, error as Error);
            throw error;
        }
    }
}

// Singleton instance
export const logger = new Logger();
