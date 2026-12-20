import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    city: user.city,
    occupation: user.occupation,
    currency: user.currency,
    goal: user.goal,
    about: user.about,
    monthlyBudget: user.monthlyBudget,
    createdAt: user.createdAt
  };
}

function createToken(user) {
  return jwt.sign({}, process.env.JWT_SECRET, { subject: user.id, expiresIn: '7d' });
}

router.post('/signup', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (name.length < 2 || name.length > 40 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
      return res.status(400).json({ message: 'Enter a valid name and email, and a password of at least 8 characters.' });
    }

    const exists = await User.exists({ email });
    if (exists) return res.status(409).json({ message: 'An account with this email already exists.' });

    const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
    return res.status(201).json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    return res.json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(401).json({ message: 'Account not found. Please sign in again.' });
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.patch('/profile', requireAuth, async (req, res, next) => {
  try {
    const allowedFields = ['name', 'phone', 'city', 'occupation', 'currency', 'goal', 'about', 'monthlyBudget'];
    const updates = {};
    allowedFields.forEach(field => {
      if (Object.hasOwn(req.body, field)) updates[field] = req.body[field];
    });

    if (typeof updates.name === 'string') updates.name = updates.name.trim();
    if (updates.name !== undefined && (updates.name.length < 2 || updates.name.length > 40)) {
      return res.status(400).json({ message: 'Name must be between 2 and 40 characters.' });
    }
    if (updates.monthlyBudget !== undefined && (!Number.isFinite(Number(updates.monthlyBudget)) || Number(updates.monthlyBudget) < 1)) {
      return res.status(400).json({ message: 'Monthly budget must be greater than zero.' });
    }
    if (updates.monthlyBudget !== undefined) updates.monthlyBudget = Number(updates.monthlyBudget);

    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: 'Account not found.' });
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

export default router;
