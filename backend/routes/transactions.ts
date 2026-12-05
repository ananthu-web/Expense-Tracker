import express from 'express';
import Transaction from '../models/Transaction';
import { protect } from '../middleware/authMiddleware';
import { errorMessage } from '../utils';

const router = express.Router();

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user?._id.toString() }).sort({ date: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: errorMessage(error) });
  }
});

router.post('/', async (req, res) => {
  const { amount, type, category, date, notes, clientId } = req.body;
  try {
    // Offline sync retry: return the already-saved copy instead of duplicating
    if (clientId) {
      const existing = await Transaction.findOne({ user: req.user?._id, clientId });
      if (existing) return res.status(200).json(existing);
    }
    const transaction = await Transaction.create({
      user: req.user?._id.toString(), amount, type, category, date, notes, clientId
    });
    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ message: errorMessage(error) });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    if (transaction.user.toString() !== req.user?._id.toString()) return res.status(401).json({ message: 'Not authorized' });
    
    await transaction.deleteOne();
    res.json({ message: 'Transaction removed' });
  } catch (error) {
    res.status(500).json({ message: errorMessage(error) });
  }
});

router.put('/:id', async (req, res) => {
  try {
    let transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    if (transaction.user.toString() !== req.user?._id.toString()) return res.status(401).json({ message: 'Not authorized' });

    transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: errorMessage(error) });
  }
});

export default router;
