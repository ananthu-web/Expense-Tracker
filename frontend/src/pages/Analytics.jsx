import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAppStore } from '../store/useAppStore';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Calendar, ChevronDown } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#a855f7', '#ec4899'];

export default function Analytics() {
  const token = useAppStore(state => state.token);
  const [data, setData] = useState({ pieChartData: [], trendData: [], availableMonths: [], currentMonthLabel: '' });
  const [selectedMonth, setSelectedMonth] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const monthParam = selectedMonth ? `?month=${selectedMonth}` : '';
        const res = await axios.get(`/api/analytics/summary${monthParam}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        setData({ 
          pieChartData: res.data.pieChartData, 
          trendData: res.data.trendData,
          availableMonths: res.data.availableMonths || [],
          currentMonthLabel: res.data.currentMonthLabel || ''
        });

        if (!selectedMonth && res.data.availableMonths && res.data.availableMonths.length > 0) {
           setSelectedMonth(res.data.availableMonths[0]);
        }
      } catch (error) {
        console.error('Failed to fetch analytics', error);
      }
    };
    if (token) fetchData();
  }, [token, selectedMonth]);

  return (
    <div className="h-full flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Dynamic Header & Month Selector */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 pt-2 pb-6 border-b border-slate-700/50 gap-5">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight leading-none mb-2 text-glow">Analytics</h1>
          <p className="text-slate-400 text-lg">Detailed tracking isolated for <span className="text-primary font-semibold">{data.currentMonthLabel || 'Current Month'}</span>.</p>
        </div>
        
        <div className="relative group w-full md:w-auto">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Calendar className="h-5 w-5 text-primary drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
          </div>
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="appearance-none w-full md:w-auto bg-slate-800/80 border border-slate-600/50 hover:border-primary/50 text-white font-bold py-3.5 pl-12 pr-12 rounded-[16px] shadow-lg focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all cursor-pointer backdrop-blur-md"
          >
            {data.availableMonths.map(m => {
              const [y, mm] = m.split('-');
              const dateObj = new Date(y, mm - 1);
              return <option key={m} value={m}>{dateObj.toLocaleString('default', { month: 'long', year: 'numeric' })}</option>
            })}
          </select>
          <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400 group-hover:text-primary transition-colors">
            <ChevronDown className="h-5 w-5" />
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Category Breakdown (Pie Chart) */}
        <div className="glass-card p-6 border border-slate-700/50 bg-slate-800/30 rounded-[32px] shadow-lg">
          <h2 className="text-xl font-bold text-white tracking-wide mb-6">Expense By Category</h2>
          {data.pieChartData.length === 0 ? (
            <div className="flex bg-slate-800/50 rounded-2xl w-full h-64 items-center justify-center text-slate-500 font-medium border border-dashed border-slate-700">No expenses recorded for this month.</div>
          ) : (
            <>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.pieChartData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value" stroke="none">
                      {data.pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.5)' }}
                      itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                      formatter={(value) => `₹${value}`}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-6">
                {data.pieChartData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-2">
                    <span className="w-3 h-3 shrink-0 rounded-full shadow-sm" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                    <span className="text-[12px] font-bold text-slate-300 tracking-wide truncate max-w-[120px]" title={entry.name}>{entry.name}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Monthly Trend (Bar Chart) */}
        <div className="glass-card p-6 border border-slate-700/50 bg-slate-800/30 rounded-[32px] shadow-lg">
          <h2 className="text-xl font-bold text-white tracking-wide mb-6">Income vs Expense Trend</h2>
          {data.trendData?.length === 0 ? (
            <div className="flex bg-slate-800/50 rounded-2xl w-full h-64 items-center justify-center text-slate-500 font-medium border border-dashed border-slate-700">No trend data available.</div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.trendData}>
                  <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickMargin={10} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255, 255, 0, 0.05)' }}
                    contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.5)' }}
                  />
                  <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
}
