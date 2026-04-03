import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAppStore } from '../store/useAppStore';
import toast from 'react-hot-toast';
import { Filter, Search, Receipt } from 'lucide-react';
import TransactionItem from '../components/TransactionItem';

export default function Transactions() {
  const token = useAppStore(state => state.token);
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const fetchTransactions = async () => {
    try {
      const { data } = await axios.get('/api/transactions', { headers: { Authorization: `Bearer ${token}` } });
      setTransactions(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => { if (token) fetchTransactions(); }, [token]);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/transactions/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Deleted successfully');
      setTransactions(prev => prev.filter(t => t._id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleEdit = () => toast('Editing coming soon!', { icon: '✏️' });

  const filtered = transactions.filter(t => {
    if (filter !== 'All' && t.type !== filter) return false;
    if (search && !t.category.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const totalIncome = transactions.filter(t => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'Expense').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="flex flex-col md:flex-row gap-6 px-5 pt-8 pb-10 md:px-0 md:pt-0 md:items-start animate-in fade-in duration-500">

      {/* ── Main List Column ── */}
      <div className="flex-1 flex flex-col space-y-5 min-w-0">

        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Records</h1>
          <button className="w-10 h-10 bg-white dark:bg-gray-800 rounded-full shadow-sm flex items-center justify-center border border-slate-100 dark:border-gray-700 text-slate-600 dark:text-gray-400 active:scale-95 transition-all">
            <Filter className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-gray-500" />
          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white dark:bg-gray-800 border border-slate-100 dark:border-gray-700 rounded-2xl py-3.5 pl-12 pr-4 text-slate-800 dark:text-gray-100 font-medium placeholder:text-slate-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-[0_2px_10px_rgba(0,0,0,0.02)] dark:shadow-none"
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

        {/* Transaction List */}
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

      {/* ── Desktop Right Sidebar Stats ── */}
      <div className="hidden md:flex flex-col gap-4 w-[280px] xl:w-[320px] shrink-0">
        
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
            <span className="text-xs text-slate-400 dark:text-gray-600">{transactions.filter(t => t.type === 'Income').length} entries</span>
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
            <span className="text-xs text-slate-400 dark:text-gray-600">{transactions.filter(t => t.type === 'Expense').length} entries</span>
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

        {/* Tips Card */}
        <div className="bg-indigo-50 dark:bg-indigo-950/40 rounded-[24px] border border-indigo-100 dark:border-indigo-900/50 p-5">
          <p className="text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-widest mb-2">💡 Tip</p>
          <p className="text-sm text-indigo-800 dark:text-indigo-300 font-medium leading-relaxed">Swipe left on any transaction to delete it quickly, or tap + to add a new one.</p>
        </div>
      </div>

    </div>
  );
}
