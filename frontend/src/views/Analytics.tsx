'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import axios from 'axios';
import { useAppStore } from '../store/useAppStore';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ChevronDown, TrendingUp, TrendingDown, Wallet, X, Receipt } from 'lucide-react';
import { useThemeStore } from '../store/useThemeStore';
import type { AnalyticsData, Transaction } from '../types';

const COLORS = ['#6366f1', '#10b981', '#f43f5e', '#f59e0b', '#8b5cf6', '#0ea5e9'];

export default function Analytics() {
  const token = useAppStore(state => state.token);
  const { isDark } = useThemeStore();
  const [data, setData] = useState<AnalyticsData>({ pieChartData: [], trendData: [], availableMonths: [], currentMonthLabel: '', summary: null });
  const [filter, setFilter] = useState('monthly'); // 'monthly' | 'yearly' | 'all'
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  // Drill-down states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategoryData, setSelectedCategoryData] = useState({ name: '', total: 0 });
  const [categoryTransactions, setCategoryTransactions] = useState<Transaction[]>([]);
  const [modalLoading, setModalLoading] = useState(false);

  // Auto-refresh on new transaction
  useEffect(() => {
    const handler = () => setRefreshKey(k => k + 1);
    window.addEventListener('transactionAdded', handler);
    return () => window.removeEventListener('transactionAdded', handler);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        let queryParams = new URLSearchParams();
        if (filter === 'monthly' && selectedMonth) queryParams.append('month', selectedMonth);
        else if (filter === 'yearly') { queryParams.append('filter', 'yearly'); queryParams.append('year', selectedYear); }
        else if (filter === 'all') queryParams.append('filter', 'all');
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';

        const res = await axios.get(`/api/analytics/summary${queryString}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData({
          pieChartData: res.data.pieChartData,
          trendData: res.data.trendData,
          availableMonths: res.data.availableMonths || [],
          currentMonthLabel: res.data.currentMonthLabel || '',
          summary: res.data.summary || null
        });
        if (!selectedMonth && res.data.availableMonths?.length > 0) {
          setSelectedMonth(res.data.availableMonths[0]);
        }
      } catch (error) {
        console.error('Failed to fetch analytics', error);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchData();
  }, [token, filter, selectedMonth, selectedYear, refreshKey]);

  const handleCategoryClick = async (categoryName: string, totalSpent: number) => {
    setSelectedCategoryData({ name: categoryName, total: totalSpent });
    setIsModalOpen(true);
    setModalLoading(true);
    setCategoryTransactions([]);

    try {
      let queryParams = new URLSearchParams();
      queryParams.append('category', categoryName);
      if (filter === 'monthly' && selectedMonth) queryParams.append('month', selectedMonth);
      else if (filter === 'yearly') { queryParams.append('filter', 'yearly'); queryParams.append('year', selectedYear); }
      else if (filter === 'all') queryParams.append('filter', 'all');

      const res = await axios.get(`/api/analytics/category-transactions?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCategoryTransactions(res.data);
    } catch (error) {
      console.error('Failed to fetch category transactions', error);
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) return (
    <div className="px-4 pt-4 md:px-0 md:pt-0 space-y-5">
      <div className="h-8 w-48 bg-slate-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map(i => <div key={i} className="h-24 bg-slate-100 dark:bg-gray-800 rounded-3xl animate-pulse" />)}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="h-[260px] bg-slate-100 dark:bg-gray-800 rounded-3xl animate-pulse" />
        <div className="h-[260px] bg-slate-100 dark:bg-gray-800 rounded-3xl animate-pulse" />
      </div>
    </div>
  );

  const totalExpense = data.pieChartData.reduce((s, d) => s + d.value, 0);

  // Chart theme values
  const gridColor = isDark ? '#1f2937' : '#f1f5f9';
  const tickColor = isDark ? '#6b7280' : '#94a3b8';
  const tooltipBg = isDark ? '#1f2937' : '#ffffff';
  const tooltipBorder = isDark ? '#374151' : 'transparent';

  return (
    <div className="flex flex-col px-4 pt-4 pb-10 md:px-0 md:pt-0 space-y-5 animate-in fade-in duration-500">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Analytics</h1>
          <p className="text-sm text-slate-400 dark:text-gray-500 font-medium mt-0.5">{data.currentMonthLabel}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex bg-slate-100 dark:bg-gray-800 p-1 rounded-xl">
             <button onClick={() => setFilter('monthly')} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === 'monthly' ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-gray-300'}`}>Monthly</button>
             <button onClick={() => setFilter('yearly')} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === 'yearly' ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-gray-300'}`}>Yearly</button>
             <button onClick={() => setFilter('all')} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === 'all' ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-gray-300'}`}>All Time</button>
          </div>
          
          {filter === 'monthly' && (
            <div className="relative">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="appearance-none bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200 font-semibold py-1.5 pl-3 pr-8 rounded-xl shadow-sm focus:outline-none text-xs"
              >
                {data.availableMonths.map(m => {
                  const [y, mm] = m.split('-');
                  return <option key={m} value={m}>{new Date(Number(y), Number(mm) - 1).toLocaleString('default', { month: 'short', year: 'numeric' })}</option>;
                })}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 dark:text-gray-500 pointer-events-none" />
            </div>
          )}

          {filter === 'yearly' && data.availableMonths && (
            <div className="relative">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="appearance-none bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200 font-semibold py-1.5 pl-3 pr-8 rounded-xl shadow-sm focus:outline-none text-xs"
              >
                {[...new Set(data.availableMonths.map(m => m.split('-')[0]))].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 dark:text-gray-500 pointer-events-none" />
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      {data.summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { 
              label: 'Total Income', value: `₹${data.summary.income?.toFixed(2) || '0'}`, icon: TrendingUp,
              classes: {
                container: 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100 dark:border-emerald-900/50',
                iconBox: 'bg-emerald-100 dark:bg-emerald-900/40',
                icon: 'text-emerald-600 dark:text-emerald-400',
                text: 'text-emerald-700 dark:text-emerald-400'
              }
            },
            { 
              label: 'Total Expenses', value: `₹${data.summary.expense?.toFixed(2) || '0'}`, icon: TrendingDown,
              classes: {
                container: 'bg-rose-50 dark:bg-rose-950/30 border-rose-100 dark:border-rose-900/50',
                iconBox: 'bg-rose-100 dark:bg-rose-900/40',
                icon: 'text-rose-600 dark:text-rose-400',
                text: 'text-rose-700 dark:text-rose-400'
              }
            },
            { 
              label: 'Net Balance', value: `₹${data.summary.balance?.toFixed(2) || '0'}`, icon: Wallet,
              classes: {
                container: 'bg-indigo-50 dark:bg-indigo-950/30 border-indigo-100 dark:border-indigo-900/50',
                iconBox: 'bg-indigo-100 dark:bg-indigo-900/40',
                icon: 'text-indigo-600 dark:text-indigo-400',
                text: 'text-indigo-700 dark:text-indigo-400'
              }
            }
          ].map(({ label, value, icon: Icon, classes }) => (
            <div key={label} className={`${classes.container} border rounded-[24px] p-5 flex items-center gap-4`}>
              <div className={`${classes.iconBox} w-11 h-11 rounded-2xl flex items-center justify-center shrink-0`}>
                <Icon className={`${classes.icon} w-5 h-5`} />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-gray-400 font-semibold truncate">{label}</p>
                <p className={`${classes.text} text-lg font-extrabold mt-0.5 truncate`}>{value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 min-w-0">

        {/* Pie Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-[28px] shadow-sm border border-slate-100 dark:border-gray-700 min-w-0">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Spending by Category</h2>
          {data.pieChartData.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-slate-400 dark:text-gray-500 text-sm border-2 border-dashed border-slate-100 dark:border-gray-700 rounded-2xl">No expense data yet.</div>
          ) : (
            <>
              <div className="relative h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.pieChartData} cx="50%" cy="50%" innerRadius={62} outerRadius={95} paddingAngle={4} dataKey="value" stroke="none">
                      {data.pieChartData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ borderRadius: '16px', border: `1px solid ${tooltipBorder}`, background: tooltipBg, boxShadow: '0 8px 30px rgba(0,0,0,0.15)', padding: '8px 14px' }}
                      formatter={(value) => [`₹${Number(value ?? 0).toFixed(2)}`, '']}
                      itemStyle={{ color: isDark ? '#f1f5f9' : '#0f172a', fontWeight: 600 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <p className="text-xs text-slate-400 dark:text-gray-500 font-medium">Spent</p>
                  <p className="text-2xl font-extrabold text-slate-800 dark:text-white">₹{totalExpense.toFixed(0)}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {data.pieChartData.map((entry, index) => (
                  <div 
                    key={entry.name} 
                    onClick={() => handleCategoryClick(entry.name, entry.value)}
                    className="flex items-center gap-2.5 bg-slate-50 dark:bg-gray-700/50 rounded-2xl p-2.5 min-w-0 cursor-pointer hover:bg-slate-100 dark:hover:bg-gray-600 transition-colors"
                  >
                    <span className="w-3 h-3 shrink-0 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-700 dark:text-gray-200 truncate">{entry.name}</p>
                      <p className="text-xs text-slate-400 dark:text-gray-500">₹{entry.value.toFixed(0)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Bar Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-[28px] shadow-sm border border-slate-100 dark:border-gray-700 min-w-0">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">Monthly Trend</h2>
            <div className="flex gap-3 text-[10px] font-bold text-slate-500 dark:text-gray-400">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Income</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500 inline-block" /> Expense</span>
            </div>
          </div>
          {!data.trendData?.length ? (
            <div className="h-44 flex items-center justify-center text-slate-400 dark:text-gray-500 text-sm border-2 border-dashed border-slate-100 dark:border-gray-700 rounded-2xl">No trend data available.</div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.trendData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: tickColor, fontWeight: 600 }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: tickColor }} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip
                    cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(99,102,241,0.04)', radius: 8 }}
                    contentStyle={{ borderRadius: '16px', border: `1px solid ${tooltipBorder}`, background: tooltipBg, boxShadow: '0 8px 30px rgba(0,0,0,0.15)', padding: '8px 14px' }}
                    itemStyle={{ fontWeight: '600', fontSize: '12px', color: isDark ? '#f1f5f9' : '#0f172a' }}
                    labelStyle={{ color: tickColor, fontSize: '10px' }}
                  />
                  <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="Expense" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

      </div>

      {/* Drill-down Modal */}
      {createPortal(
        <AnimatePresence>
          {isModalOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm z-[80]"
                onClick={() => setIsModalOpen(false)}
              />
              
              {/* Desktop Modal Content */}
              <div className="hidden md:block">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: '-50%', x: '-50%', marginTop: -8 }}
                  animate={{ opacity: 1, scale: 1, y: '-50%', x: '-50%', marginTop: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: '-50%', x: '-50%', marginTop: -8 }}
                  transition={{ type: 'spring', damping: 26, stiffness: 380 }}
                  className="fixed top-1/2 left-1/2 w-full max-w-md bg-white dark:bg-gray-900 rounded-[28px] z-[90] shadow-2xl border border-slate-100 dark:border-gray-700 flex flex-col max-h-[85vh]"
                >
                  <div className="p-7 pb-4 shrink-0 flex items-center justify-between border-b border-slate-50 dark:border-gray-800">
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                        {selectedCategoryData.name}
                      </h2>
                      <p className="text-sm font-semibold text-rose-500 mt-1">₹{selectedCategoryData.total.toFixed(2)} spent</p>
                    </div>
                    <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-500 dark:text-gray-400 transition-all self-start">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-7 pt-4 overflow-y-auto space-y-3">
                    {modalLoading ? (
                       <div className="py-8 flex justify-center"><div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>
                    ) : categoryTransactions.length === 0 ? (
                       <div className="py-8 text-center text-sm text-slate-400 dark:text-gray-500">No transactions found.</div>
                    ) : (
                       categoryTransactions.map(t => (
                         <div key={t._id} className="bg-slate-50 dark:bg-gray-800/50 p-4 rounded-2xl border border-slate-100 dark:border-gray-700/50 flex gap-3">
                            <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-500 shrink-0">
                               <Receipt className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                               <div className="flex justify-between items-start mb-1">
                                 <p className="font-bold text-slate-800 dark:text-white truncate pr-2">{t.category}</p>
                                 <p className="font-black text-rose-500 shrink-0">-₹{t.amount.toFixed(2)}</p>
                               </div>
                               <p className="text-xs font-semibold text-slate-400 dark:text-gray-500">{format(new Date(t.date), 'MMM dd, yyyy')}</p>
                               {t.notes && <p className="text-sm font-medium text-slate-600 dark:text-gray-300 mt-2 bg-white dark:bg-gray-900 p-2.5 rounded-xl border border-slate-100 dark:border-gray-700">{t.notes}</p>}
                            </div>
                         </div>
                       ))
                    )}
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
                  className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 rounded-t-3xl z-[90] shadow-2xl border-t border-slate-100 dark:border-gray-700 flex flex-col max-h-[85vh]"
                  style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}
                >
                  <div className="p-5 pb-3 shrink-0 border-b border-slate-50 dark:border-gray-800">
                    <div className="w-10 h-1 bg-slate-200 dark:bg-gray-700 rounded-full mx-auto mb-4" />
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                          {selectedCategoryData.name}
                        </h2>
                        <p className="text-sm font-semibold text-rose-500 mt-0.5">₹{selectedCategoryData.total.toFixed(2)} spent</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 text-slate-500 dark:text-gray-400"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="p-4 overflow-y-auto space-y-3">
                    {modalLoading ? (
                       <div className="py-8 flex justify-center"><div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>
                    ) : categoryTransactions.length === 0 ? (
                       <div className="py-8 text-center text-sm text-slate-400 dark:text-gray-500">No transactions found.</div>
                    ) : (
                       categoryTransactions.map(t => (
                         <div key={t._id} className="bg-slate-50 dark:bg-gray-800/50 p-4 rounded-2xl border border-slate-100 dark:border-gray-700/50 flex gap-3">
                            <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-500 shrink-0">
                               <Receipt className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                               <div className="flex justify-between items-start mb-1">
                                 <p className="font-bold text-slate-800 dark:text-white truncate pr-2">{t.category}</p>
                                 <p className="font-black text-rose-500 shrink-0">-₹{t.amount.toFixed(2)}</p>
                               </div>
                               <p className="text-xs font-semibold text-slate-400 dark:text-gray-500">{format(new Date(t.date), 'MMM dd, yyyy')}</p>
                               {t.notes && <p className="text-sm font-medium text-slate-600 dark:text-gray-300 mt-2 bg-white dark:bg-gray-900 p-2.5 rounded-xl border border-slate-100 dark:border-gray-700">{t.notes}</p>}
                            </div>
                         </div>
                       ))
                    )}
                  </div>
                </motion.div>
              </div>
            </>
          )}
        </AnimatePresence>,
        document.body
      )}

    </div>
  );
}
