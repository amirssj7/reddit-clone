import { pool } from '../../config/db';
import { RegisterDto, LoginDto, SafeUser, AuthResponse } from './auth.types';
import { hashPassword, comparePassword } from '../../utils/password';
import { signToken } from '../../utils/jwt';
import { ResultSetHeader, RowDataPacket } from 'mysql2/promise';

export async function register(data: RegisterDto): Promise<AuthResponse> {
  // Check if email or username already exists
  const [emailCheck] = await pool.query<RowDataPacket[]>(
    'SELECT id FROM users WHERE email = ?',
    [data.email]
  );

  if (Array.isArray(emailCheck) && emailCheck.length > 0) {
    throw new Error('Email already exists');
  }

  const [usernameCheck] = await pool.query<RowDataPacket[]>(
    'SELECT id FROM users WHERE username = ?',
    [data.username]
  );

  if (Array.isArray(usernameCheck) && usernameCheck.length > 0) {
    throw new Error('Username already exists');
  }

  // Hash password
  const password_hash = await hashPassword(data.password);

  // Insert user
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
    [data.username, data.email, password_hash]
  );

  const userId = result.insertId;

  // Get created user
  const [users] = await pool.query<RowDataPacket[]>(
    'SELECT id, username, email, created_at FROM users WHERE id = ?',
    [userId]
  );

  const user = Array.isArray(users) && users.length > 0 ? (users[0] as SafeUser) : null;

  if (!user) {
    throw new Error('Failed to create user');
  }

  // Generate token
  const token = signToken({ userId: user.id, email: user.email });

  return {
    user,
    token,
  };
}

export async function login(data: LoginDto): Promise<AuthResponse> {
  // Find user by email
  const [users] = await pool.query<RowDataPacket[]>(
    'SELECT id, username, email, password_hash, created_at FROM users WHERE email = ?',
    [data.email]
  );

  const user = Array.isArray(users) && users.length > 0 ? users[0] : null;

  if (!user) {
    throw new Error('Invalid email or password');
  }

  // Compare password
  const isPasswordValid = await comparePassword(data.password, user.password_hash as string);

  if (!isPasswordValid) {
    throw new Error('Invalid email or password');
  }

  // Return safe user object
  const safeUser: SafeUser = {
    id: user.id as number,
    username: user.username as string,
    email: user.email as string,
    created_at: user.created_at as Date,
  };

  // Generate token
  const token = signToken({ userId: safeUser.id, email: safeUser.email });

  return {
    user: safeUser,
    token,
  };
}

export async function getMe(userId: number): Promise<SafeUser> {
  const [users] = await pool.query<RowDataPacket[]>(
    'SELECT id, username, email, created_at FROM users WHERE id = ?',
    [userId]
  );

  const user = Array.isArray(users) && users.length > 0 ? (users[0] as SafeUser) : null;

  if (!user) {
    throw new Error('User not found');
  }

  return user;
}

