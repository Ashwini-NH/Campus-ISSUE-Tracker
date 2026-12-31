import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Issue } from '../models/Issue.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { seedDemoIssues } from '../utils/demoSeed.js';

const DEMO_EMAIL = 'demo@issuetracker.local';

// The token's "sub" claim holds the user id; the middleware looks the user up on every request.
const signToken = (user) => jwt.sign({ sub: user.id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.exists({ email })) throw new AppError('Email already registered', 409);

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });
  res.status(201).json({ token: signToken(user), user });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  // Same message for "no such user" and "wrong password", so the endpoint does not reveal which emails exist.
  if (!valid) throw new AppError('Invalid email or password', 401);

  res.json({ token: signToken(user), user });
});

// One-click reviewer access: creates a shared demo account and sample data on first use.
export const demoLogin = asyncHandler(async (_req, res) => {
  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    // The demo account gets a random password nobody knows, so it can only be entered via this endpoint.
    const passwordHash = await bcrypt.hash(randomUUID(), 10);
    user = await User.create({ name: 'Demo Reviewer', email: DEMO_EMAIL, passwordHash });
  }
  if ((await Issue.countDocuments({ reporter: user._id })) === 0) {
    await seedDemoIssues(user._id);
  }
  res.json({ token: signToken(user), user });
});

export const me = (req, res) => res.json({ user: req.user });
