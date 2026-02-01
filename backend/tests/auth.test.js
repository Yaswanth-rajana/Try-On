const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const authRoutes = require('../routes/authRoutes');
const userRoutes = require('../routes/userRoutes');


const app = express();

require('dotenv').config();

app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
});

afterAll(async () => {
    await mongoose.connection.close();
});

describe('Auth & Protected Routes', () => {
    let token;
    const testUser = {
        name: 'Test User',
        email: `test${Date.now()}@example.com`,
        password: 'password123'
    };

    it('should signup a new user', async () => {
        const res = await request(app)
            .post('/api/auth/signup')
            .send(testUser);
        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('accessToken');
        token = res.body.accessToken;
    });

    it('should login the user', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: testUser.email,
                password: testUser.password
            });
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('accessToken');
        token = res.body.accessToken; // Update token just in case
    });

    it('should access protected route with token', async () => {
        const res = await request(app)
            .get('/api/users/profile')
            .set('Authorization', `Bearer ${token}`);
        expect(res.statusCode).toEqual(200);
        expect(res.body.email).toEqual(testUser.email);
    });

    it('should fail to access protected route without token', async () => {
        const res = await request(app)
            .get('/api/users/profile');
        expect(res.statusCode).toEqual(401);
    });
});
