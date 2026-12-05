'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAppStore } from '../store/useAppStore';
import toast from 'react-hot-toast';
import { Filter, Search, Receipt, ChevronDown } from 'lucide-react';
import TransactionItem from '../components/TransactionItem';
import EditTransactionModal from '../components/EditTransactionModal';
import type { Transaction } from '../types';

export default function Transactions() {
  const token = useAppStore(state => state.token);
  const currentMonthStr = new Date().toISOString().substring(0, 7);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const fetchTransactions = async () => {
    try {
      const { data } = await axios.get('/api/transactions', { headers: { Authorization: `Bearer ${token}` } });
      setTransactions(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => { if (token) fetchTransactions(); }, [token]);

  // Auto-refresh when a new transaction is added via the FAB
  useEffect(() => {
    const handler = () => fetchTransactions();
    window.addEventListener('transactionAdded', handler);
    return () => window.removeEventListener('transactionAdded', handler);
  }, [token]);

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`/api/transactions/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Deleted successfully');
      setTransactions(prev => prev.filter(t => t._id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
  };
  
  const handleTransactionUpdated = (updatedTx: Transaction) => {
    setTransactions(prev => prev.map(t => t._id === updatedTx._id ? updatedTx : t));
  };

  const availableMonthsSet = new Set(transactions.map(t => t.date.substring(0, 7)));
  availableMonthsSet.add(currentMonthStr);
  const availableMonths = [...availableMonthsSet].sort((a,b) => b.localeCompare(a));

  const monthFiltered = transactions.filter(t => {
    if (selectedMonth !== 'All' && !t.date.startsWith(selectedMonth)) return false;
    if (search && !t.category.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const filtered = monthFiltered.filter(t => filter === 'All' || t.type === filter);

  const totalIncome = monthFiltered.filter(t => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = monthFiltered.filter(t => t.type === 'Expense').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="flex flex-col md:flex-row gap-0 md:gap-6 md:items-start animate-in fade-in duration-500">

      {/* ── Main List Column ── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* ── Sticky Controls (title, search, filters) ── */}
        <div className="sticky top-0 z-20 bg-white dark:bg-gray-900 md:bg-slate-100 md:dark:bg-gray-950 backdrop-blur-sm px-4 pt-4 pb-3 md:px-0 md:pt-0 md:pb-4 space-y-4 border-b border-slate-100 dark:border-gray-800 md:border-none">

          {/* Header */}
          <div className="flex flex-wrap sm:flex-nowrap justify-between items-center gap-3 md:pt-0 pt-0">
            <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Records</h1>
            <div className="flex items-center gap-2">
              <div className="relative">
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="appearance-none bg-white dark:bg-gray-800 border border-slate-100 dark:border-gray-700 text-slate-700 dark:text-gray-200 font-bold py-2.5 pl-4 pr-9 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-sm"
                >
                  <option value="All">All Time</option>
                  {availableMonths.map(m => {
                    const [y, mm] = m.split('-');
                    return <option key={m} value={m}>{new Date(Number(y), Number(mm) - 1).toLocaleString('default', { month: 'short', year: 'numeric' })}</option>;
                  })}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-gray-500 pointer-events-none" />
              </div>
              <button className="w-10 h-10 shrink-0 bg-white dark:bg-gray-800 rounded-full shadow-sm flex items-center justify-center border border-slate-100 dark:border-gray-700 text-slate-600 dark:text-gray-400 active:scale-95 transition-all hidden md:flex">
                <Filter className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white dark:bg-gray-800 border border-slate-100 dark:border-gray-700 rounded-2xl py-3.5 pl-12 pr-4 text-slate-800 dark:text-gray-100 font-medium placeholder:text-slate-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-sm dark:shadow-none"
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex bg-slate-200/50 dark:bg-gray-800 p-1 rounded-2xl">
            {['All', 'Expense', 'Income'].map(tab => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all ${
                  filter === tab
                    ? 'bg-white dark:bg-gray-700 text-slate-800 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-gray-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Section label */}
          <h3 className="text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest ml-1">
            {filtered.length} {filter === 'All' ? 'transactions' : filter.toLowerCase() + 's'}
          </h3>
        </div>

        {/* ── Scrollable Transaction List ── */}
        <div className="px-4 md:px-0 pb-10 pt-2">
          {transactions.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-gray-800 flex items-center justify-center mb-5 text-slate-300 dark:text-gray-600">
                <Receipt className="w-10 h-10" />
              </div>
              <p className="text-lg font-bold text-slate-800 dark:text-white">No records yet</p>
              <p className="text-sm font-medium text-slate-500 dark:text-gray-400 mt-1 max-w-[200px]">Use the + button to add your first transaction.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-20 text-center text-slate-500 dark:text-gray-400 font-medium">No results matched your search.</div>
          ) : (
            <div>
              {filtered.map(t => (
                <TransactionItem key={t._id} transaction={t} onDelete={handleDelete} onEdit={handleEdit} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Desktop Right Sidebar Stats (sticky) ── */}
      <div className="hidden md:flex flex-col gap-4 w-[280px] xl:w-[320px] shrink-0 sticky top-0">
        
        {/* Summary Cards */}
        <div className="bg-white dark:bg-gray-800 rounded-[24px] border border-slate-100 dark:border-gray-700 shadow-sm p-5 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest">Summary</h3>

          <div className="flex items-center justify-between py-3 border-b border-slate-50 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">↑</span>
              </div>
              <div>
                <p className="text-xs text-slate-400 dark:text-gray-500 font-medium">Total Income</p>
                <p className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">₹{totalIncome.toFixed(2)}</p>
              </div>
            </div>
            <span className="text-xs text-slate-400 dark:text-gray-600">{monthFiltered.filter(t => t.type === 'Income').length} entries</span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-slate-50 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-rose-50 dark:bg-rose-950/50 flex items-center justify-center">
                <span className="text-rose-500 dark:text-rose-400 font-bold text-sm">↓</span>
              </div>
              <div>
                <p className="text-xs text-slate-400 dark:text-gray-500 font-medium">Total Expenses</p>
                <p className="text-base font-extrabold text-rose-500 dark:text-rose-400">₹{totalExpense.toFixed(2)}</p>
              </div>
            </div>
            <span className="text-xs text-slate-400 dark:text-gray-600">{monthFiltered.filter(t => t.type === 'Expense').length} entries</span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center">
                <span className="text-indigo-600 dark:text-indigo-400 font-bold text-sm">≈</span>
              </div>
              <div>
                <p className="text-xs text-slate-400 dark:text-gray-500 font-medium">Net Balance</p>
                <p className={`text-base font-extrabold ${totalIncome - totalExpense >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-rose-500 dark:text-rose-400'}`}>
                  ₹{(totalIncome - totalExpense).toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>

      <EditTransactionModal 
        isOpen={!!editingTransaction}
        transaction={editingTransaction}
        onClose={() => setEditingTransaction(null)}
        onTransactionUpdated={handleTransactionUpdated}
      />
    </div>
  );
}
