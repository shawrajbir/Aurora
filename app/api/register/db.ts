
// Simple mock database for Aurora
// In a production app, this would be a real database like PostgreSQL, MongoDB, or Redis.

const users = [
    {
        email: 'demo@aurora.ai',
        password: 'password123',
        name: 'Demo Operator'
    }
];

export function getUsers() {
    return users;
}

export function saveUser(userData: { email: string; password: any; name: string }) {
    const existingUser = users.find(u => u.email === userData.email);
    if (existingUser) {
        throw new Error('User already exists');
    }

    users.push(userData);
    return userData;
}
