/**
 * Database Abstraction Layer
 * Provides a scalable interface that can work with JSON files (dev) or real databases (production)
 */

import fs from 'fs';
import path from 'path';

export interface User {
    id: number | string;
    email: string;
    password: string;
    name: string;
    createdAt?: string;
}

class Database {
    private usersFilePath: string;
    private cache: Map<string, any>;
    private cacheExpiry: Map<string, number>;
    private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

    constructor() {
        this.usersFilePath = path.join(process.cwd(), 'data', 'users.json');
        this.cache = new Map();
        this.cacheExpiry = new Map();
        this.ensureDataDirectory();
    }

    private ensureDataDirectory() {
        const dataDir = path.join(process.cwd(), 'data');
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        if (!fs.existsSync(this.usersFilePath)) {
            fs.writeFileSync(this.usersFilePath, JSON.stringify([], null, 2));
        }
    }

    private getCacheKey(operation: string, params?: any): string {
        return `${operation}:${JSON.stringify(params || {})}`;
    }

    private getFromCache<T>(key: string): T | null {
        const expiry = this.cacheExpiry.get(key);
        if (expiry && expiry > Date.now()) {
            return this.cache.get(key) as T;
        }
        this.cache.delete(key);
        this.cacheExpiry.delete(key);
        return null;
    }

    private setCache(key: string, value: any): void {
        this.cache.set(key, value);
        this.cacheExpiry.set(key, Date.now() + this.CACHE_TTL);
    }

    private invalidateCache(pattern?: string): void {
        if (pattern) {
            for (const key of this.cache.keys()) {
                if (key.startsWith(pattern)) {
                    this.cache.delete(key);
                    this.cacheExpiry.delete(key);
                }
            }
        } else {
            this.cache.clear();
            this.cacheExpiry.clear();
        }
    }

    private readUsers(): User[] {
        try {
            const data = fs.readFileSync(this.usersFilePath, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Error reading users file:', error);
            return [];
        }
    }

    private writeUsers(users: User[]): void {
        try {
            // Atomic write: write to temp file first, then rename
            const tempPath = `${this.usersFilePath}.tmp`;
            fs.writeFileSync(tempPath, JSON.stringify(users, null, 2));
            fs.renameSync(tempPath, this.usersFilePath);
            this.invalidateCache('users');
        } catch (error) {
            console.error('Error writing users file:', error);
            throw new Error('Failed to save user data');
        }
    }

    async getUsers(): Promise<User[]> {
        const cacheKey = this.getCacheKey('users:all');
        const cached = this.getFromCache<User[]>(cacheKey);
        if (cached) return cached;

        const users = this.readUsers();
        this.setCache(cacheKey, users);
        return users;
    }

    async getUserByEmail(email: string): Promise<User | null> {
        const cacheKey = this.getCacheKey('users:email', { email });
        const cached = this.getFromCache<User | null>(cacheKey);
        if (cached !== null) return cached;

        const users = await this.getUsers();
        const user = users.find(u => u.email === email) || null;
        this.setCache(cacheKey, user);
        return user;
    }

    async getUserById(id: number | string): Promise<User | null> {
        const cacheKey = this.getCacheKey('users:id', { id });
        const cached = this.getFromCache<User | null>(cacheKey);
        if (cached !== null) return cached;

        const users = await this.getUsers();
        const user = users.find(u => u.id === id) || null;
        this.setCache(cacheKey, user);
        return user;
    }

    async createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<User> {
        const users = this.readUsers();

        // Check if user already exists
        const existingUser = users.find(u => u.email === userData.email);
        if (existingUser) {
            throw new Error('User already exists');
        }

        const newUser: User = {
            ...userData,
            id: Date.now(),
            createdAt: new Date().toISOString(),
        };

        users.push(newUser);
        this.writeUsers(users);

        return newUser;
    }

    async updateUser(id: number | string, updates: Partial<User>): Promise<User | null> {
        const users = this.readUsers();
        const userIndex = users.findIndex(u => u.id === id);

        if (userIndex === -1) {
            return null;
        }

        users[userIndex] = { ...users[userIndex], ...updates };
        this.writeUsers(users);

        return users[userIndex];
    }

    async deleteUser(id: number | string): Promise<boolean> {
        const users = this.readUsers();
        const filteredUsers = users.filter(u => u.id !== id);

        if (filteredUsers.length === users.length) {
            return false; // User not found
        }

        this.writeUsers(filteredUsers);
        return true;
    }

    // Health check method
    async healthCheck(): Promise<boolean> {
        try {
            await this.getUsers();
            return true;
        } catch {
            return false;
        }
    }
}

// Singleton instance
let dbInstance: Database | null = null;

export function getDatabase(): Database {
    if (!dbInstance) {
        dbInstance = new Database();
    }
    return dbInstance;
}

export default Database;
