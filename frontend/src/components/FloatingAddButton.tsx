'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Plus, X, ArrowRight, Tag, TrendingDown, TrendingUp, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAppStore } from '../store/useAppStore';
import { getErrorMessage } from '../types';

const expenseCategories = ['Food', 'Petrol', 'Utilities', 'Shopping', 'Personal Care', 'Health & Fitness', 'Entertainment', 'Bills', 'Creditors', 'Debtors', 'Other'];
const incomeCategories = ['Salary', 'Freelance', 'Investment', 'Gift', 'Business', 'Other'];

interface FloatingAddButtonProps {
  desktopMode?: boolean;
  onTransactionAdded?: () => void;
}

export default function FloatingAddButton({ desktopMode = false, onTransactionAdded }: FloatingAddButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [type, setType] = useState('Expense'); // 'Expense' | 'Income'
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const token = useAppStore(state => state.token);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset form on close
  const closeForm = useCallback(() => {
    setIsOpen(false);
    setAmount('');
    setCategory('');
    setCustomCategory('');
    setNotes('');
    setType('Expense');
    setDate(new Date().toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [isOpen]);

  // Reset category/custom field when type changes
  useEffect(() => {
    setCategory('');
    setCustomCategory('');
  }, [type]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      await axios.post('/api/transactions', payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success(`${type === 'Income' ? '💰' : '💸'} ₹${parsedAmount.toFixed(2)} · ${finalCategory}`);
      closeForm();
      // Notify parent to refresh data
      if (onTransactionAdded) onTransactionAdded();
      // Dispatch a custom event so any page can refresh
      window.dispatchEvent(new CustomEvent('transactionAdded'));
    } catch (err) {
      console.error('Transaction error:', err);
      toast.error(getErrorMessage(err, 'Failed to save transaction'));
    } finally {
      setLoading(false);
    }
  };

  const categories = type === 'Expense' ? expenseCategories : incomeCategories;
  const isExpense = type === 'Expense';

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

      {/* Type Toggle */}
      <div className="flex bg-slate-100 dark:bg-gray-800 p-1 rounded-2xl">
        <button
          type="button"
          onClick={() => setType('Expense')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${isExpense
            ? 'bg-rose-500 text-white shadow-sm'
            : 'text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-white'
            }`}
        >
          <TrendingDown className="w-4 h-4" /> Expense
        </button>
        <button
          type="button"
          onClick={() => setType('Income')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${!isExpense
            ? 'bg-emerald-500 text-white shadow-sm'
            : 'text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-white'
            }`}
        >
          <TrendingUp className="w-4 h-4" /> Income
        </button>
      </div>

      {/* Amount Input */}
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

      {/* Date Input */}
      <div>
        <div className="flex items-center gap-2 mb-2.5 text-slate-500 dark:text-gray-400 font-semibold text-xs uppercase tracking-widest">
          <Calendar className="w-3.5 h-3.5" /> Date
        </div>
        <input
          type="date"
          required
          value={date}
          max={new Date().toISOString().split('T')[0]}
          onChange={(e) => setDate(e.target.value)}
          className="w-full bg-slate-50 dark:bg-gray-800 border-2 border-transparent border-slate-200 dark:border-gray-700 py-3 px-4 rounded-2xl outline-none transition-all text-slate-800 dark:text-white font-bold text-base focus:border-indigo-400 dark:focus:border-indigo-500"
        />
      </div>

      {/* Category Grid */}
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

        {/* Custom Category Field (Only visible when 'Other' is selected) */}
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
                className="w-full bg-slate-50 dark:bg-gray-800 border-2 border-slate-200 dark:border-gray-700 py-3 px-4 rounded-xl outline-none transition-all text-slate-800 dark:text-white font-bold text-base focus:border-indigo-400 dark:focus:border-indigo-500 placeholder:text-base placeholder:font-medium"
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
            className="w-full bg-slate-50 dark:bg-gray-800 border-2 border-transparent border-slate-200 dark:border-gray-700 py-3 px-4 rounded-xl outline-none transition-all text-slate-800 dark:text-white font-medium text-base focus:border-indigo-400 dark:focus:border-indigo-500 placeholder:text-slate-400 dark:placeholder:text-gray-500"
          />
        </div>
      </div>

      {/* Submit */}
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
            Save {type} <ArrowRight className="w-5 h-5" />
          </>
        )}
      </button>
    </form>
  );

  /* ── Desktop trigger button ── */
  if (desktopMode) {
    return (
      <>
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-sm px-5 py-2.5 rounded-2xl shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30 transition-all"
        >
          <Plus className="w-4 h-4" />
          Add Transaction
        </button>

        {createPortal(
          <AnimatePresence>
            {isOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm z-[80]"
                  onClick={closeForm}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: '-50%', x: '-50%', marginTop: -8 }}
                  animate={{ opacity: 1, scale: 1, y: '-50%', x: '-50%', marginTop: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: '-50%', x: '-50%', marginTop: -8 }}
                  transition={{ type: 'spring', damping: 26, stiffness: 380 }}
                  className="fixed top-1/2 left-1/2 w-full max-w-md bg-white dark:bg-gray-900 rounded-[28px] z-[90] shadow-2xl border border-slate-100 dark:border-gray-700"
                >
                  <div className="p-7">
                    <div className="flex items-center justify-between mb-5">
                      <h2 className="text-xl font-extrabold text-slate-800 dark:text-white">Quick Add</h2>
                      <button
                        onClick={closeForm}
                        className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-500 dark:text-gray-400 transition-all"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    {renderFormContent()}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}
      </>
    );
  }

  /* ── Mobile FAB + bottom sheet ── */
  return (
    <>
      {/* FAB sits nested gracefully into the nav bar gap */}
      <div
        className="absolute left-1/2 -translate-x-1/2 z-[70]"
        style={{ bottom: 'calc(env(safe-area-inset-bottom) + 36px)' }}
      >
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`w-14 h-14 active:scale-95 text-white rounded-full flex items-center justify-center shadow-[0_8px_28px_rgba(99,102,241,0.45)] transition-all duration-300 ${isOpen
            ? 'bg-slate-700 dark:bg-gray-600'
            : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
        >
          <motion.div animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: 0.2 }}>
            <Plus className="w-7 h-7" />
          </motion.div>
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm z-[80]"
              onClick={closeForm}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="absolute bottom-0 left-0 right-0 bg-white dark:bg-gray-900 rounded-t-3xl z-[90] shadow-2xl border-t border-slate-100 dark:border-gray-700"
              style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}
            >
              <div className="p-5 pt-4">
                {/* Drag handle */}
                <div className="w-10 h-1 bg-slate-200 dark:bg-gray-700 rounded-full mx-auto mb-4" />
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-extrabold text-slate-800 dark:text-white">Add Transaction</h2>
                  <button
                    type="button"
                    onClick={closeForm}
                    className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 text-slate-500 dark:text-gray-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {renderFormContent()}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
