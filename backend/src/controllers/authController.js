/**
 * Auth Controller
 * Handles authentication operations
 */

import jwt from 'jsonwebtoken';
import {
  createUser,
  findUserByEmail,
  findUserById,
} from '../repositories/userRepository.js';
import userService from '../services/userService.js';

export const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const hashedPassword = await userService.hashPassword(password);
    const newUser = await createUser({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      phone,
    });

    const token = jwt.sign({ userId: newUser.id }, process.env.JWT_SECRET || 'secret_key', {
      expiresIn: process.env.JWT_EXPIRE || '7d',
    });

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        _id: newUser.id,
        id: newUser.id,
        firstName: newUser.firstName,
        email: newUser.email,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const user = await findUserByEmail(email, { includePassword: true });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isPasswordValid = await userService.comparePassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'secret_key', {
      expiresIn: process.env.JWT_EXPIRE || '7d',
    });

    res.json({
      message: 'Login successful',
      token,
      user: {
        _id: user.id,
        id: user.id,
        firstName: user.firstName,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

export const logout = async (req, res) => {
  res.json({ message: 'Logout successful' });
};

export const verifyToken = async (req, res) => {
  try {
    const user = await findUserById(req.userId);

    if (!user) {
      return res.status(401).json({ valid: false, error: 'Invalid token' });
    }

    res.json({
      valid: true,
      user,
    });
  } catch (error) {
    res.status(401).json({ valid: false, error: 'Invalid token' });
  }
};
