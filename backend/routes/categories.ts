import express from 'express';
import Category from '../models/Category';
import Transaction from '../models/Transaction';
import { protect } from '../middleware/authMiddleware';
import { errorMessage } from '../utils';

const router = express.Router();

router.use(protect);

type CatType = 'Income' | 'Expense';

const DEFAULTS: Record<CatType, string[]> = {
  Expense: ['Food', 'Petrol', 'Utilities', 'Shopping', 'Personal Care', 'Health & Fitness', 'Entertainment', 'Bills', 'Creditors', 'Debtors'],
  Income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Business'],
};

const isType = (value: unknown): value is CatType => value === 'Income' || value === 'Expense';

// Deleting a category here only removes it from the picker.
// Transactions already saved keep their category text untouched.

/** List the user's categories. First time: start from the defaults plus any custom ones already used. */
router.get('/', async (req, res) => {
  try {
    const user = req.user?._id.toString();
    const count = await Category.countDocuments({ user });
    if (count === 0) {
      const docs: { user: string | undefined; name: string; type: CatType }[] = [];
      for (const type of ['Expense', 'Income'] as CatType[]) {
        const used = await Transaction.distinct('category', { user, type });
        const seen = new Set<string>();
        const names = [...DEFAULTS[type], ...used.map((c: string) => c.trim())].filter((n) => {
          const key = n.toLowerCase();
          if (!n || key === 'other' || seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        names.forEach((name) => docs.push({ user, name, type }));
      }
      await Category.insertMany(docs);
    }
    const categories = await Category.find({ user }).sort({ _id: 1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: errorMessage(error) });
  }
});

router.post('/', async (req, res) => {
  try {
    const user = req.user?._id.toString();
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const { type } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name is required' });
    if (name.length > 30) return res.status(400).json({ message: 'Category name is too long' });
    if (!isType(type)) return res.status(400).json({ message: 'Type must be Income or Expense' });

    const existing = await Category.find({ user, type });
    if (existing.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      return res.status(400).json({ message: 'Category already exists' });
    }
    const category = await Category.create({ user, name, type });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: errorMessage(error) });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    if (category.user.toString() !== req.user?._id.toString()) return res.status(401).json({ message: 'Not authorized' });
    await category.deleteOne();
    res.json({ message: 'Category removed' });
  } catch (error) {
    res.status(500).json({ message: errorMessage(error) });
  }
});

export default router;
