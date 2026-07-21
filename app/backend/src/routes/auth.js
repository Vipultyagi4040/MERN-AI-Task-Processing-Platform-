import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User.js';
import { config } from '../config.js';

export const authRouter = Router();
const registerSchema = z.object({ name: z.string().min(2).max(80), email: z.email(), password: z.string().min(8).max(72) });
const loginSchema = z.object({ email: z.email(), password: z.string().min(1) });
const tokenFor = user => jwt.sign({ sub: user._id.toString(), email: user.email }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

authRouter.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid registration data', errors: parsed.error.flatten() });
  const { name, email, password } = parsed.data;
  if (await User.exists({ email: email.toLowerCase() })) return res.status(409).json({ message: 'Email already registered' });
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
  res.status(201).json({ token: tokenFor(user), user: { id: user._id, name: user.name, email: user.email } });
});

authRouter.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid credentials format' });
  const user = await User.findOne({ email: parsed.data.email.toLowerCase() });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return res.status(401).json({ message: 'Invalid email or password' });
  res.json({ token: tokenFor(user), user: { id: user._id, name: user.name, email: user.email } });
});
