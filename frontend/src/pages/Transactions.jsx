import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAppStore } from '../store/useAppStore';
import toast from 'react-hot-toast';
import { Trash2, Plus, Receipt } from 'lucide-react';

export default function Transactions() {
  const token = useAppStore(state => state.token);
  const [transactions, setTransactions] = useState([]);
  
  // Form State
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ amount: '', type: 'Expense', category: '', date: new Date().toISOString().split('T')[0], notes: '' });

  const fetchTransactions = async () => {
    try {
      const { data } = await axios.get('/api/transactions', { headers: { Authorization: `Bearer ${token}` } });
      setTransactions(data);
    } catch (e) {
      console.error(e);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (token) fetchTransactions(); }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.category) return toast.error('Amount and Category required');
    try {
      await axios.post('/api/transactions', formData, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Transaction saved!');
      setShowForm(false);
      setFormData({ amount: '', type: 'Expense', category: '', date: new Date().toISOString().split('T')[0], notes: '' });
      fetchTransactions();
    } catch {
      toast.error('Failed to add transaction');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/transactions/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Transaction deleted');
      fetchTransactions();
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="h-full flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Header */}
      <div className="flex justify-between items-end mb-10 pb-6 border-b border-slate-700/50">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight leading-none mb-2">Transactions</h1>
          <p className="text-slate-400 mt-1 text-lg">Manage and review your entries.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="lg:hidden bg-primary hover:bg-blue-600 text-white px-5 py-3 rounded-xl flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-primary/20 font-bold tracking-wide">
          <Plus className="w-5 h-5"/> New Entry
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Form Overlay/Column */}
        <div className={`col-span-1 lg:col-span-4 ${showForm ? 'block mb-6' : 'hidden lg:block'}`}>
          <div className="glass-card p-6 border border-slate-700/50 rounded-[24px] sticky top-4 bg-slate-800/40 shadow-xl">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-3 text-white tracking-wide">
              <div className="p-2 bg-primary/20 rounded-lg text-primary"><Plus className="w-5 h-5 pointer-events-none" /></div> Record Entry
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Type</label>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setFormData({...formData, type: 'Expense'})} className={`flex-1 py-3.5 rounded-xl text-sm font-bold transition-all shadow-sm ${formData.type === 'Expense' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 shadow-inner' : 'bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:bg-slate-700/60'}`}>Expense</button>
                  <button type="button" onClick={() => setFormData({...formData, type: 'Income'})} className={`flex-1 py-3.5 rounded-xl text-sm font-bold transition-all shadow-sm ${formData.type === 'Income' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-inner' : 'bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:bg-slate-700/60'}`}>Income</button>
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mt-2 mb-2">Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                  <input type="number" step="0.01" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="w-full bg-slate-900/50 border border-slate-700/80 rounded-xl py-3.5 pl-9 pr-4 text-white font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-inner" placeholder="0.00" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mt-2 mb-2">Category</label>
                <input type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-slate-900/50 border border-slate-700/80 rounded-xl p-3.5 text-white font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-inner" placeholder="e.g. Groceries, Rent..." />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mt-2 mb-2">Date</label>
                <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full bg-slate-900/50 border border-slate-700/80 rounded-xl p-3.5 text-white font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-inner css-date-icon-invert" />
              </div>

              <div className="pt-4">
                <button type="submit" className="w-full bg-primary hover:bg-blue-500 text-white font-bold tracking-wide py-4 rounded-xl transition-all active:scale-[0.98] shadow-[0_4px_15px_rgba(59,130,246,0.3)] hover:shadow-[0_6px_20px_rgba(59,130,246,0.4)]">Save Entry</button>
              </div>

            </form>
          </div>
        </div>

        {/* Transactions List */}
        <div className="col-span-1 lg:col-span-8">
          <div className="glass-card rounded-[24px] overflow-hidden border border-slate-700/50 min-h-[500px] shadow-xl bg-slate-800/30 flex flex-col">
            <div className="p-6 border-b border-slate-700/50 bg-slate-800/60 backdrop-blur-md">
              <h2 className="text-xl font-bold text-white tracking-wide">Recent History</h2>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              {transactions.length === 0 ? (
                <div className="p-16 text-slate-400 flex flex-col items-center justify-center text-center h-full">
                  <div className="w-20 h-20 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center mb-5 shadow-inner">
                    <Receipt className="w-10 h-10 text-slate-500" />
                  </div>
                  <p className="text-lg font-semibold text-white">No transactions found</p>
                  <p className="text-sm mt-2 font-medium">Add an income or expense on the left to see it here.</p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-700/40">
                  {transactions.map(t => (
                    <li key={t._id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-slate-700/40 transition-colors duration-200 group">
                      <div className="flex items-center gap-5 mb-3 sm:mb-0">
                        <div className={`p-4 rounded-[16px] shadow-inner ${t.type === 'Income' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                          <Receipt className="w-6 h-6 drop-shadow-sm" />
                        </div>
                        <div>
                          <p className="font-extrabold text-white text-lg tracking-wide">{t.category}</p>
                          <p className="text-[13px] text-slate-400 font-semibold mt-0.5 tracking-wider uppercase">{new Date(t.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between sm:justify-end gap-6 sm:w-auto mt-2 sm:mt-0 px-2 sm:px-0">
                        <p className={`font-extrabold text-2xl tracking-tighter ${t.type === 'Income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {t.type === 'Income' ? '+' : '-'}₹{t.amount.toFixed(2)}
                        </p>
                        <button onClick={() => handleDelete(t._id)} className="text-slate-500 hover:text-rose-400 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-all p-2.5 rounded-xl hover:bg-rose-500/10 bg-slate-800/80 sm:bg-transparent border border-slate-700/50 sm:border-transparent">
                          <Trash2 className="w-5 h-5 pointer-events-none" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
