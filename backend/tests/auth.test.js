const request = require('supertest');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createPool } = require('../config/db'); // Only import createPool

let pool;
let authRoute;
let User;
let app;

// Mock dotenv to ensure test environment variables are loaded
jest.mock('dotenv', () => ({
  config: jest.fn(),
}));

const originalJwtSign = jwt.sign;
const originalJwtVerify = jwt.verify;

describe('Auth API', () => {
  let connection;
  let tempPool;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.DB_DATABASE_TEST = 'investments_test_db';

    // Use a temporary pool to create the database
    tempPool = createPool();

    try {
      connection = await tempPool.getConnection();
      await connection.query('DROP DATABASE IF EXISTS investments_test_db');
      await connection.query('CREATE DATABASE investments_test_db');
      connection.release();

      // Now, create the main pool that connects to the newly created test database
      pool = createPool();
      connection = await pool.getConnection(); // Get a connection from the main pool

      // Dynamically load modules AFTER the test database and main pool are set up
      authRoute = require('../routes/auth');
      User = require('../models/user');

      app = express();
      app.use(express.json());
      app.use('/api/auth', authRoute);

      // Now populate the schema
      await connection.query('USE investments_test_db');
      const fs = require('fs');
      const path = require('path');
      const schema = fs.readFileSync(path.resolve(__dirname, '../database.sql')).toString();
      const schemaStatements = schema.split(';').filter(s => s.trim().length > 0);
      for (const statement of schemaStatements) {
        await connection.query(statement);
      }
    } catch (error) {
      console.error('Error during beforeAll setup:', error);
      throw error;
    }

    // Mock JWT functions to control token generation and verification
    jwt.sign = jest.fn((payload, secret, options, callback) => {
      if (callback) {
        callback(null, 'mock_token');
      } else {
        return 'mock_token';
      }
    });
    jwt.verify = jest.fn((token, secret) => ({
      user: { id: 'test_user_uuid' }
    }));
  });

  afterAll(async () => {
    if (connection) {
      await connection.query('DROP DATABASE IF EXISTS investments_test_db');
      connection.release();
    }
    if (pool) {
      await pool.end();
    }
    if (tempPool) {
      await tempPool.end();
    }
    // Restore original JWT functions
    jwt.sign = originalJwtSign;
    jwt.verify = originalJwtVerify;
    // Reset loaded modules for subsequent test runs (if any)
    jest.resetModules();
  });

  beforeEach(async () => {
    if (connection) {
      // Clear data from all tables needed for tests
      await connection.query('DELETE FROM transaction_logs');
      await connection.query('DELETE FROM investments');
      await connection.query('DELETE FROM investment_products');
      await connection.query('DELETE FROM users');
    }
  });

  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        first_name: 'John',
        last_name: 'Doe',
        email: 'john.doe@example.com',
        password: 'password123',
        risk_appetite: 'moderate',
      });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');

    const [users] = await connection.query('SELECT * FROM users WHERE email = ?', ['john.doe@example.com']);
    expect(users.length).toBe(1);
    expect(users[0].first_name).toBe('John');
  });

  it('should not register a user with an existing email', async () => {
    await request(app)
      .post('/api/auth/signup')
      .send({
        first_name: 'Jane',
        last_name: 'Doe',
        email: 'jane.doe@example.com',
        password: 'password123',
      });

    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        first_name: 'Jane',
        last_name: 'Doe',
        email: 'jane.doe@example.com',
        password: 'password123',
      });
    expect(res.statusCode).toEqual(400);
    expect(res.body.msg).toBe('User already exists');
  });

  it('should login an existing user', async () => {
    const password = 'password123';
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    await connection.query(
      'INSERT INTO users (id, first_name, last_name, email, password_hash, risk_appetite) VALUES (?, ?, ?, ?, ?, ?)',
      ['test_user_uuid', 'Test', 'User', 'test@example.com', password_hash, 'moderate']
    );

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123',
      });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
  });

  it('should not login with incorrect password', async () => {
    const password = 'password123';
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    await connection.query(
      'INSERT INTO users (id, first_name, last_name, email, password_hash) VALUES (?, ?, ?, ?, ?)',
      ['test_user_uuid', 'Test', 'User', 'test@example.com', password_hash]
    );

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'wrongpassword',
      });
    expect(res.statusCode).toEqual(400);
    expect(res.body.msg).toBe('Invalid credentials');
  });

  it('should not login with non-existent email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'nonexistent@example.com',
        password: 'password123',
      });
    expect(res.statusCode).toEqual(400);
    expect(res.body.msg).toBe('Invalid credentials');
  });

  it('should request password reset token', async () => {
    const password = 'password123';
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    await connection.query(
      'INSERT INTO users (id, first_name, last_name, email, password_hash, risk_appetite) VALUES (?, ?, ?, ?, ?, ?)',
      ['test_user_uuid', 'Test', 'User', 'forgot@example.com', password_hash, 'moderate']
    );

    const res = await request(app)
      .post('/api/auth/forgot-password')
      .send({
        email: 'forgot@example.com',
      });
    expect(res.statusCode).toEqual(200);
    expect(res.body.msg).toBe('Password reset token sent to email');
  });

  it('should reset password with valid token', async () => {
    const password = 'password123';
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    await connection.query(
      'INSERT INTO users (id, first_name, last_name, email, password_hash, reset_password_token, reset_password_expires, risk_appetite) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      ['test_user_uuid', 'Test', 'User', 'reset@example.com', password_hash, 'valid_token', new Date(Date.now() + 3600000), 'moderate']
    );

    const res = await request(app)
      .post('/api/auth/reset-password/valid_token')
      .send({
        newPassword: 'newpassword123',
      });
    expect(res.statusCode).toEqual(200);
    expect(res.body.msg).toBe('Password has been reset');

    const [users] = await connection.query('SELECT password_hash FROM users WHERE id = ?', ['test_user_uuid']);
    const isMatch = await bcrypt.compare('newpassword123', users[0].password_hash);
    expect(isMatch).toBe(true);
  });

  it('should not reset password with invalid or expired token', async () => {
    const res = await request(app)
      .post('/api/auth/reset-password/invalid_token')
      .send({
        newPassword: 'newpassword123',
      });
    expect(res.statusCode).toEqual(400);
    expect(res.body.msg).toBe('Invalid or expired reset token');
  });

  it('should provide password strength suggestions', async () => {
    const res = await request(app)
      .post('/api/auth/password-strength')
      .send({
        password: 'weak',
      });
    expect(res.statusCode).toEqual(200);
    expect(res.body.strength).toBe('Weak');
    expect(res.body.suggestions).toEqual(expect.arrayContaining([
      'Password should be at least 8 characters long.',
      'Password should contain at least one uppercase letter.',
      'Password should contain at least one number.',
      'Password should contain at least one special character.',
    ]));

    const strongRes = await request(app)
      .post('/api/auth/password-strength')
      .send({
        password: 'StrongP@ss1',
      });
    expect(strongRes.statusCode).toEqual(200);
    expect(strongRes.body.strength).toBe('Strong');
    expect(strongRes.body.suggestions).toEqual([]);
  });
});
