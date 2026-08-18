import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ userId }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
  const refreshToken = jwt.sign({ userId }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });
  return { accessToken, refreshToken };
};

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: config.nodeEnv === 'production',
  sameSite: config.nodeEnv === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(400, 'Name, email and password are required.');
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  // Prevent self-assignment of admin role
  const safeRole = ['student', 'faculty', 'staff'].includes(role) ? role : 'visitor';

  const user = await User.create({ name, email, password, role: safeRole });
  const { accessToken } = generateTokens(user._id);

  res.cookie('accessToken', accessToken, COOKIE_OPTIONS);
  return res.status(201).json(new ApiResponse(201, { user, accessToken }, 'Account created successfully.'));
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !user.isActive) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const { accessToken } = generateTokens(user._id);
  res.cookie('accessToken', accessToken, COOKIE_OPTIONS);

  return res.json(new ApiResponse(200, { user, accessToken }, 'Login successful.'));
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('accessToken', { httpOnly: true, sameSite: 'lax' });
  return res.json(new ApiResponse(200, {}, 'Logged out successfully.'));
});

export const getMe = asyncHandler(async (req, res) => {
  return res.json(new ApiResponse(200, { user: req.user }));
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Current and new passwords are required.');
  }

  const user = await User.findById(req.user._id).select('+password');
  const isValid = await user.comparePassword(currentPassword);
  if (!isValid) {
    throw new ApiError(401, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  return res.json(new ApiResponse(200, {}, 'Password changed successfully.'));
});
