'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowRight, Tag, TrendingDown, TrendingUp, Calendar, Edit2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAppStore } from '../store/useAppStore';
import { getErrorMessage } from '../types';
import type { Transaction, TransactionType } from '../types';

const expenseCategories = ['Food', 'Petrol', 'Utilities', 'Shopping', 'Personal Care', 'Health & Fitness', 'Entertainment', 'Bills', 'Creditors', 'Debtors', 'Other'];
const incomeCategories = ['Salary', 'Freelance', 'Investment', 'Gift', 'Business', 'Other'];

interface EditTransactionModalProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
  onTransactionUpdated: (updated: Transaction) => void;
}

export default function EditTransactionModal({ transaction, isOpen, onClose, onTransactionUpdated }: EditTransactionModalProps) {
  const [type, setType] = useState<TransactionType>('Expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(false);
  const token = useAppStore(state => state.token);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && transaction) {
      setType(transaction.type);
      setAmount(transaction.amount.toString());
      setDate(new Date(transaction.date).toISOString().split('T')[0]);
      
      const categories = transaction.type === 'Expense' ? expenseCategories : incomeCategories;
      if (categories.includes(transaction.category)) {
        setCategory(transaction.category);
        setCustomCategory('');
      } else {
        setCategory('Other');
        setCustomCategory(transaction.category);
      }
      setNotes(transaction.notes || '');
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [isOpen, transaction]);

  // Reset category/custom field when type changes manually
  const handleTypeChange = (newType: TransactionType) => {
    if (newType !== type) {
      setType(newType);
      setCategory('');
      setCustomCategory('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transaction) return;
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error('Enter a valid amount');
      return;
    }
    if (!category) {
      toast.error('Please select a category');
      return;
    }

    setLoading(true);
    try {
      const finalCategory = category === 'Other' && customCategory.trim() !== '' ? customCategory.trim() : category;

      const payload = {
        type,
        amount: parsedAmount,
        category: finalCategory,
        date,
        notes: notes.trim(),
      };
      const { data } = await axios.put(`/api/transactions/${transaction._id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success(`Updated successfully!`);
      if (onTransactionUpdated) onTransactionUpdated(data);
      onClose();
    } catch (err) {
      console.error('Transaction update error:', err);
      toast.error(getErrorMessage(err, 'Failed to update transaction'));
    } finally {
      setLoading(false);
    }
  };

  const categories = type === 'Expense' ? expenseCategories : incomeCategories;
  const isExpense = type === 'Expense';

  if (!isOpen) return null;

  const getPlaceholderForCategory = (cat: string) => {
    switch (cat) {
      case 'Entertainment': return 'e.g., Movie, Concert, Gaming...';
      case 'Creditors': return 'Who do you owe? (e.g., John, Bank)';
      case 'Debtors': return 'Who owes you? (e.g., Alice, Client)';
      case 'Bills': return 'What kind of bill? (Electricity, Water)';
      case 'Food': return 'e.g., Groceries, Restaurant, Snacks';
      case 'Shopping': return 'e.g., Clothes, Electronics...';
      case 'Personal Care': return 'e.g., Salon, Skincare, Cosmetics...';
      case 'Health & Fitness': return 'e.g., Gym, Yoga, Supplement...';
      default: return 'Add a note... (optional)';
    }
  };

  const renderFormContent = () => (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex bg-slate-100 dark:bg-gray-800 p-1 rounded-2xl">
        <button
          type="button"
          onClick={() => handleTypeChange('Expense')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${isExpense
            ? 'bg-rose-500 text-white shadow-sm'
            : 'text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-white'
            }`}
        >
          <TrendingDown className="w-4 h-4" /> Expense
        </button>
        <button
          type="button"
          onClick={() => handleTypeChange('Income')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${!isExpense
            ? 'bg-emerald-500 text-white shadow-sm'
            : 'text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-white'
            }`}
        >
          <TrendingUp className="w-4 h-4" /> Income
        </button>
      </div>

      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-semibold text-slate-400 dark:text-gray-500 pointer-events-none">₹</span>
        <input
          ref={inputRef}
          type="number"
          inputMode="decimal"
          required
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          className={`w-full text-3xl font-bold bg-slate-50 dark:bg-gray-800 py-4 pl-10 pr-4 rounded-2xl outline-none border-2 transition-all placeholder:text-slate-300 dark:placeholder:text-gray-600 dark:text-white ${isExpense
            ? 'focus:border-rose-400 dark:focus:border-rose-500 border-slate-200 dark:border-gray-700'
            : 'focus:border-emerald-400 dark:focus:border-emerald-500 border-slate-200 dark:border-gray-700'
            }`}
        />
      </div>

      <div>
        <div className="flex items-center gap-2 mb-2.5 text-slate-500 dark:text-gray-400 font-semibold text-xs uppercase tracking-widest">
          <Calendar className="w-3.5 h-3.5" /> Date
        </div>
        <input
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full bg-slate-50 dark:bg-gray-800 border-2 border-transparent border-slate-200 dark:border-gray-700 py-3 px-4 rounded-2xl outline-none transition-all text-slate-800 dark:text-white font-bold text-sm focus:border-indigo-400 dark:focus:border-indigo-500"
        />
      </div>

      <div>
        <div className="flex items-center gap-2 mb-2.5 text-slate-500 dark:text-gray-400 font-semibold text-xs uppercase tracking-widest">
          <Tag className="w-3.5 h-3.5" /> Category
        </div>
        <div className="grid grid-cols-3 gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`py-2 px-1 rounded-xl text-xs font-bold transition-all truncate ${category === cat
                ? isExpense
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'bg-emerald-500 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-gray-700'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {category === 'Other' && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              className="overflow-hidden"
            >
              <input
                type="text"
                placeholder="Type your custom category..."
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                className="w-full bg-slate-50 dark:bg-gray-800 border-2 border-slate-200 dark:border-gray-700 py-3 px-4 rounded-xl outline-none transition-all text-slate-800 dark:text-white font-bold text-sm focus:border-indigo-400 dark:focus:border-indigo-500 placeholder:text-sm placeholder:font-medium"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Notes / Sub-category Details */}
        <div className="mt-3">
          <input
            type="text"
            placeholder={getPlaceholderForCategory(category === 'Other' ? customCategory : category)}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-slate-50 dark:bg-gray-800 border-2 border-transparent border-slate-200 dark:border-gray-700 py-3 px-4 rounded-xl outline-none transition-all text-slate-800 dark:text-white font-medium text-sm focus:border-indigo-400 dark:focus:border-indigo-500 placeholder:text-slate-400 dark:placeholder:text-gray-500"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !amount || !category}
        className={`w-full py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 disabled:opacity-40 active:scale-[0.98] transition-all text-white ${isExpense
          ? 'bg-rose-500 hover:bg-rose-600 shadow-lg shadow-rose-200 dark:shadow-rose-900/30'
          : 'bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-200 dark:shadow-emerald-900/30'
          }`}
      >
        {loading ? (
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            Update <ArrowRight className="w-5 h-5" />
          </>
        )}
      </button>
    </form>
  );

  const modalContent = (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm z-[80]"
        onClick={onClose}
      />
      
      {/* Desktop Modal Content */}
      <div className="hidden md:block">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: '-50%', x: '-50%', marginTop: -8 }}
          animate={{ opacity: 1, scale: 1, y: '-50%', x: '-50%', marginTop: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: '-50%', x: '-50%', marginTop: -8 }}
          transition={{ type: 'spring', damping: 26, stiffness: 380 }}
          className="fixed top-1/2 left-1/2 w-full max-w-md bg-white dark:bg-gray-900 rounded-[28px] z-[90] shadow-2xl border border-slate-100 dark:border-gray-700"
        >
          <div className="p-7">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-indigo-500" /> Edit Transaction
              </h2>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-500 dark:text-gray-400 transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderFormContent()}
          </div>
        </motion.div>
      </div>

      {/* Mobile Bottom Sheet Content */}
      <div className="md:hidden">
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 rounded-t-3xl z-[90] shadow-2xl border-t border-slate-100 dark:border-gray-700"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}
        >
          <div className="p-5 pt-4 max-h-[90vh] overflow-y-auto">
            {/* Drag handle */}
            <div className="w-10 h-1 bg-slate-200 dark:bg-gray-700 rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-indigo-500" /> Edit Record
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 text-slate-500 dark:text-gray-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderFormContent()}
          </div>
        </motion.div>
      </div>
    </>
  );

  return createPortal(
    <AnimatePresence>
      {isOpen && modalContent}
    </AnimatePresence>,
    document.body
  );
}
