import { Router } from 'express';
import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();
const categories = [
  'Food & Dining', 'Transport', 'Shopping', 'Bills & Utilities', 'Health',
  'Education', 'Entertainment', 'Salary', 'Freelance', 'Other'
];

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const filter = { owner: req.userId };
    if (['income', 'expense'].includes(req.query.type)) filter.type = req.query.type;
    if (req.query.start || req.query.end) {
      filter.date = {};
      if (req.query.start) filter.date.$gte = new Date(req.query.start);
      if (req.query.end) filter.date.$lte = new Date(req.query.end);
    }
    if (req.query.search) {
      const escaped = String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { category: { $regex: escaped, $options: 'i' } },
        { note: { $regex: escaped, $options: 'i' } }
      ];
    }
    const transactions = await Transaction.find(filter).sort({ date: -1, createdAt: -1 }).limit(1000);
    return res.json({ transactions });
  } catch (error) {
    return next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, amount, type, date, category, note = '' } = req.body;
    if (typeof name !== 'string' || name.trim().length === 0 || name.length > 70) {
      return res.status(400).json({ message: 'Transaction name is required and must be at most 70 characters.' });
    }
    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than zero.' });
    }
    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ message: 'Choose income or expense.' });
    }
    if (!date || Number.isNaN(new Date(date).getTime())) {
      return res.status(400).json({ message: 'Enter a valid transaction date.' });
    }
    if (!categories.includes(category)) {
      return res.status(400).json({ message: 'Choose a valid transaction category.' });
    }
    if (typeof note !== 'string' || note.length > 120) {
      return res.status(400).json({ message: 'Note must be at most 120 characters.' });
    }

    const transaction = await Transaction.create({
      owner: req.userId,
      name: name.trim(),
      amount: Number(amount),
      type,
      date: new Date(date),
      category,
      note: note.trim()
    });
    return res.status(201).json({ transaction });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid transaction ID.' });
    }
    const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!transaction) return res.status(404).json({ message: 'Transaction not found.' });
    return res.json({ message: 'Transaction deleted.' });
  } catch (error) {
    return next(error);
  }
});

export default router;
