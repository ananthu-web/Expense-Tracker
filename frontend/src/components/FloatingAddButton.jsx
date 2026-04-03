import { useState, useRef, useEffect } from 'react';
import { Plus, X, ArrowRight, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAppStore } from '../store/useAppStore';

const quickCategories = ['Food', 'Transport', 'Utilities', 'Shopping', 'Entertainment', 'Health'];

export default function FloatingAddButton({ desktopMode = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const token = useAppStore(state => state.token);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    } else {
      setAmount('');
      setCategory('');
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || isNaN(amount) || !category) {
      toast.error('Enter valid amount and category');
      return;
    }
    setLoading(true);
    try {
      await axios.post(
        '/api/transactions',
        { type: 'Expense', amount: Number(amount), category, date: new Date().toISOString().split('T')[0] },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`₹${amount} added to ${category} ✓`);
      setIsOpen(false);
    } catch {
      toast.error('Failed to add expense');
    } finally {
      setLoading(false);
    }
  };

  /* ── Desktop trigger button (in top header bar) ── */
  if (desktopMode) {
    return (
      <>
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-sm px-5 py-2.5 rounded-2xl shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30 transition-all"
        >
          <Plus className="w-4 h-4" />
          Add Expense
        </button>

        {/* Desktop Modal */}
        <AnimatePresence>
          {isOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm z-[80]"
                onClick={() => setIsOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white dark:bg-gray-900 rounded-[28px] z-[90] shadow-2xl overflow-hidden border border-slate-100 dark:border-gray-700"
              >
                <div className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Quick Add Expense</h2>
                    <button onClick={() => setIsOpen(false)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-500 dark:text-gray-400 transition-all">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <QuickForm
                    amount={amount} setAmount={setAmount}
                    category={category} setCategory={setCategory}
                    loading={loading} inputRef={inputRef}
                    onSubmit={handleSubmit}
                  />
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </>
    );
  }

  /* ── Mobile FAB + bottom sheet ── */
  return (
    <>
      <div className="absolute bottom-[80px] left-1/2 -translate-x-1/2 z-[70]">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white rounded-full flex items-center justify-center shadow-[0_8px_30px_rgba(99,102,241,0.4)] transition-all duration-300"
        >
          <motion.div animate={{ rotate: isOpen ? 45 : 0 }}>
            <Plus className="w-7 h-7" />
          </motion.div>
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm z-[80]"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="absolute bottom-0 left-0 w-full bg-white dark:bg-gray-900 rounded-t-3xl z-[90] shadow-2xl border-t border-slate-100 dark:border-gray-700"
              style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 20px)' }}
            >
              <div className="p-6">
                <div className="w-12 h-1.5 bg-slate-200 dark:bg-gray-700 rounded-full mx-auto mb-6" />
                <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Add Expense</h2>
                <QuickForm
                  amount={amount} setAmount={setAmount}
                  category={category} setCategory={setCategory}
                  loading={loading} inputRef={inputRef}
                  onSubmit={handleSubmit}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── Shared form content ── */
function QuickForm({ amount, setAmount, category, setCategory, loading, inputRef, onSubmit }) {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="relative">
        <span className="absolute left-5 top-1/2 -translate-y-1/2 text-2xl font-medium text-slate-400 dark:text-gray-500">₹</span>
        <input
          ref={inputRef}
          type="number"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0"
          className="w-full text-4xl font-bold text-slate-800 dark:text-white bg-slate-50 dark:bg-gray-800 py-5 pl-12 pr-5 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all border border-transparent dark:border-gray-700 placeholder:text-slate-300 dark:placeholder:text-gray-600"
        />
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3 text-slate-500 dark:text-gray-400 font-medium text-sm">
          <Tag className="w-4 h-4" /> Quick Select
        </div>
        <div className="flex flex-wrap gap-2">
          {quickCategories.map(cat => (
            <button
              key={cat} type="button" onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-2xl text-sm font-semibold transition-all ${
                category === cat
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-gray-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !amount || !category}
        className="w-full bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 disabled:opacity-40 active:scale-[0.98] transition-all"
      >
        {loading ? (
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <>Save Expense <ArrowRight className="w-5 h-5" /></>
        )}
      </button>
    </form>
  );
}
