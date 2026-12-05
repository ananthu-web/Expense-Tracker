import express from 'express';
import jwt from 'jsonwebtoken';
import type { Types } from 'mongoose';
import User from '../models/User';
import { protect } from '../middleware/authMiddleware';
import { errorMessage } from '../utils';

const router = express.Router();

const generateToken = (id: Types.ObjectId | string) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_expense_tracker_key_2026', { expiresIn: '30d' });
};

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });
    
    const user = await User.create({ name, email, password });
    if (user) {
      res.status(201).json({
        _id: user._id.toString(), name: user.name, email: user.email, token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: errorMessage(error) });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id.toString(), name: user.name, email: user.email, token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: errorMessage(error) });
  }
});

router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user?._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    
    if (req.body.password) {
      user.password = req.body.password; // Mongoose pre-save hook handles hashing
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id.toString(),
      name: updatedUser.name,
      email: updatedUser.email,
      token: generateToken(updatedUser._id)
    });
  } catch (error) {
    // Handle duplicate email errors gracefully
    if ((error as { code?: number }).code === 11000) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    res.status(500).json({ message: errorMessage(error) });
  }
});

// Set a new password (you are already logged in)
router.put('/password', protect, async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }
    const user = await User.findById(req.user?._id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.password = newPassword; // hashed by the pre-save hook
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (error) {
    res.status(500).json({ message: errorMessage(error) });
  }
});

export default router;
