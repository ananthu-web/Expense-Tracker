import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAppStore } from '../store/useAppStore';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ChevronDown, TrendingUp, TrendingDown, Wallet } from 'lucide-react';

const COLORS = ['#6366f1', '#10b981', '#f43f5e', '#f59e0b', '#8b5cf6', '#0ea5e9'];

export default function Analytics() {
  const token = useAppStore(state => state.token);
  const [data, setData] = useState({ pieChartData: [], trendData: [], availableMonths: [], currentMonthLabel: '', summary: null });
  const [selectedMonth, setSelectedMonth] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const monthParam = selectedMonth ? `?month=${selectedMonth}` : '';
        const res = await axios.get(`/api/analytics/summary${monthParam}`, {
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
  }, [token, selectedMonth]);

  if (loading) return (
    <div className="px-5 pt-8 md:px-0 md:pt-0 space-y-6">
      <div className="h-8 w-48 bg-slate-200 rounded-2xl animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1,2,3].map(i => <div key={i} className="h-24 bg-slate-100 rounded-3xl animate-pulse" />)}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="h-[300px] bg-slate-100 rounded-3xl animate-pulse" />
        <div className="h-[300px] bg-slate-100 rounded-3xl animate-pulse" />
      </div>
    </div>
  );

  const totalExpense = data.pieChartData.reduce((s, d) => s + d.value, 0);

  return (
    <div className="flex flex-col px-5 pt-8 pb-10 md:px-0 md:pt-0 space-y-6 animate-in fade-in duration-500">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Analytics</h1>
          <p className="text-sm text-slate-400 font-medium mt-0.5">{data.currentMonthLabel}</p>
        </div>
        <div className="relative">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="appearance-none bg-white border border-slate-200 text-slate-700 font-semibold py-2 pl-4 pr-8 rounded-2xl shadow-sm focus:outline-none text-sm"
          >
            {data.availableMonths.map(m => {
              const [y, mm] = m.split('-');
              return <option key={m} value={m}>{new Date(y, mm - 1).toLocaleString('default', { month: 'short', year: 'numeric' })}</option>;
            })}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Desktop: 3 KPI cards across top */}
      {data.summary && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Income', value: `₹${data.summary.income?.toFixed(2) || '0'}`, icon: TrendingUp, color: 'emerald' },
            { label: 'Total Expenses', value: `₹${data.summary.expense?.toFixed(2) || '0'}`, icon: TrendingDown, color: 'rose' },
            { label: 'Net Balance', value: `₹${data.summary.balance?.toFixed(2) || '0'}`, icon: Wallet, color: 'indigo' }
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className={`bg-${color}-50 border border-${color}-100 rounded-[24px] p-5 flex items-center gap-4`}>
              <div className={`w-11 h-11 rounded-2xl bg-${color}-100 flex items-center justify-center shrink-0`}>
                <Icon className={`w-5 h-5 text-${color}-600`} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold">{label}</p>
                <p className={`text-lg font-extrabold text-${color}-700 mt-0.5`}>{value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Charts: stacked mobile, 2-col desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-[28px] shadow-sm border border-slate-100">
          <h2 className="text-sm font-bold text-slate-800 mb-4">Spending by Category</h2>
          {data.pieChartData.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-slate-400 text-sm border-2 border-dashed border-slate-100 rounded-2xl">No expense data yet.</div>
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
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.12)', padding: '8px 14px' }}
                      formatter={(value) => [`₹${value.toFixed(2)}`, '']}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <p className="text-xs text-slate-400 font-medium">Spent</p>
                  <p className="text-2xl font-extrabold text-slate-800">₹{totalExpense.toFixed(0)}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {data.pieChartData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-2.5 bg-slate-50 rounded-2xl p-2.5">
                    <span className="w-3 h-3 shrink-0 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-700 truncate">{entry.name}</p>
                      <p className="text-xs text-slate-400">₹{entry.value.toFixed(0)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Bar Chart */}
        <div className="bg-white p-6 rounded-[28px] shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-sm font-bold text-slate-800">Monthly Trend</h2>
            <div className="flex gap-3 text-[10px] font-bold text-slate-500">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Income</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500 inline-block" /> Expense</span>
            </div>
          </div>
          {!data.trendData?.length ? (
            <div className="h-44 flex items-center justify-center text-slate-400 text-sm border-2 border-dashed border-slate-100 rounded-2xl">No trend data available.</div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.trendData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip
                    cursor={{ fill: 'rgba(99,102,241,0.04)', radius: 8 }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.10)', padding: '8px 14px' }}
                    itemStyle={{ fontWeight: '600', fontSize: '12px' }}
                    labelStyle={{ color: '#94a3b8', fontSize: '10px' }}
                  />
                  <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="Expense" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
