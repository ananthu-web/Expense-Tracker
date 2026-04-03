import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAppStore } from '../store/useAppStore';
import { 
  ArrowUpRight, ArrowDownRight, Wallet, Activity, Calendar, TrendingUp, TrendingDown, ChevronDown,
  AlertTriangle, Award, CheckCircle, Tag, ArrowDownCircle, ArrowUpCircle, Sparkles
} from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const PIE_COLORS = ['#3b82f6', '#10b981', '#f43f5e', '#8b5cf6', '#f59e0b', '#06b6d4'];

const ICON_MAP = {
  AlertTriangle,
  Award,
  CheckCircle,
  TrendingUp,
  Tag,
  Calendar,
  ArrowDownCircle,
  ArrowUpCircle
};

export default function Dashboard() {
  const token = useAppStore(state => state.token);
  
  const [data, setData] = useState(null);
  const [insights, setInsights] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(''); 
  
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const monthParam = selectedMonth ? `?month=${selectedMonth}` : '';
        
        // Execute parallel extraction mapping
        const [sumRes, insRes] = await Promise.all([
          axios.get(`/api/analytics/summary${monthParam}`, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`/api/analytics/insights${monthParam}`, { headers: { Authorization: `Bearer ${token}` } })
        ]);

        setData(sumRes.data);
        setInsights(insRes.data);

        if (!selectedMonth && sumRes.data.availableMonths.length > 0) {
           setSelectedMonth(sumRes.data.availableMonths[0]);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard', error);
      }
    };
    if (token) fetchDashboard();
  }, [token, selectedMonth]);

  if (!data) return (
    <div className="flex h-full items-center justify-center">
       <div className="animate-spin w-10 h-10 border-[5px] border-primary border-t-transparent rounded-full drop-shadow-lg"></div>
    </div>
  );

  const { summary, changes, availableMonths, currentMonthLabel, pieChartData, trendData } = data;

  const renderChangeBadge = (changeValue, inverseLogic = false) => {
    if (changeValue === 0 || changeValue === null || isNaN(changeValue)) {
      return <span className="text-slate-500 text-[10px] md:text-xs font-bold px-2 py-0.5 rounded-full bg-slate-800/50 border border-slate-700/50">~ 0% vs last month</span>;
    }
    
    const isIncrease = changeValue > 0;
    const isBad = inverseLogic ? isIncrease : !isIncrease;
    const colorClass = isBad ? 'text-rose-400 bg-rose-500/10 border-rose-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    const Icon = isIncrease ? TrendingUp : TrendingDown;
    
    return (
      <span className={`flex items-center gap-1 text-[10px] md:text-xs font-bold px-2 py-0.5 rounded-full border ${colorClass}`}>
        <Icon className="w-3 h-3" /> {Math.abs(changeValue).toFixed(1)}% vs last month
      </span>
    );
  };

  return (
    <div className="h-full flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Dynamic Header & Built-in Month Selector */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 pt-2 pb-6 border-b border-slate-700/50 gap-5">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight leading-none mb-2">Financial Overview</h1>
          <p className="text-slate-400 text-lg">Detailed tracking isolated for <span className="text-primary font-semibold">{currentMonthLabel}</span>.</p>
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
            {availableMonths.map(m => {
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

      {/* AI Smart Insights */}
      {insights.length > 0 && (
        <div className="mb-8 animate-in slide-in-from-left-4 duration-1000">
           <h3 className="text-[12px] font-extrabold text-[#8b5cf6] uppercase tracking-widest mb-3 flex items-center gap-2 drop-shadow-md">
             <Sparkles className="w-4 h-4" /> AI Smart Suggestions
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
             {insights.map(insight => {
                const InsightIcon = ICON_MAP[insight.icon] || Activity;
                let colorBase = 'border-blue-500/20 bg-blue-500/10 text-blue-400'; 
                let blurTint = 'rgba(59,130,246,0.15)';
                if (insight.type === 'danger') { colorBase = 'border-rose-500/30 bg-rose-500/10 text-rose-400'; blurTint = 'rgba(244,63,94,0.15)'; }
                if (insight.type === 'success') { colorBase = 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'; blurTint = 'rgba(16,185,129,0.15)'; }
                if (insight.type === 'warning') { colorBase = 'border-amber-500/30 bg-amber-500/10 text-amber-500'; blurTint = 'rgba(245,158,11,0.15)'; }
                
                return (
                  <div key={insight.id} className={`relative p-5 rounded-[24px] border shadow-sm flex flex-col gap-2 transition-all hover:scale-[1.02] cursor-default ${colorBase} overflow-hidden group`}>
                    <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full filter blur-[20px] transition-all duration-700 group-hover:blur-[30px]" style={{ backgroundColor: blurTint }}></div>
                    <div className="flex items-center gap-2 relative z-10">
                       <InsightIcon className="w-5 h-5 shrink-0" />
                       <h4 className="text-[13px] font-extrabold text-white tracking-wide uppercase">{insight.title}</h4>
                    </div>
                    <p className="text-[13px] font-medium text-slate-300 leading-relaxed relative z-10 mt-1">{insight.message}</p>
                  </div>
                );
             })}
           </div>
        </div>
      )}

      {/* Primary Month Focus - KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        
        <div className="glass-card p-6 border-t-2 border-t-primary hover:-translate-y-1 transition-all duration-300 rounded-[24px] shadow-lg relative overflow-hidden group bg-slate-800/40">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-bl-full -z-10 group-hover:scale-125 transition-transform duration-500"></div>
          <div className="flex justify-between items-start mb-6">
             <div className="space-y-1.5 flex flex-col items-start w-full">
               <h3 className="text-slate-400 font-bold tracking-wider text-[11px] uppercase">Net Balance</h3>
               {renderChangeBadge(changes.balanceChange, false)}
             </div>
             <div className="p-3 bg-primary/10 border border-primary/20 rounded-[14px] text-primary shadow-inner shrink-0 mt-2"><Wallet className="w-5 h-5"/></div>
          </div>
          <p className="text-4xl md:text-5xl font-extrabold text-white tracking-tighter mb-2">₹{summary.balance.toFixed(2)}</p>
        </div>

        <div className="glass-card p-6 border-t-2 border-t-emerald-500 hover:-translate-y-1 transition-all duration-300 rounded-[24px] shadow-lg relative overflow-hidden group bg-slate-800/40">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-bl-full -z-10 group-hover:scale-125 transition-transform duration-500"></div>
          <div className="flex justify-between items-start mb-6">
             <div className="space-y-1.5 flex flex-col items-start w-full">
               <h3 className="text-slate-400 font-bold tracking-wider text-[11px] uppercase">Total Income</h3>
               {renderChangeBadge(changes.incomeChange, false)}
             </div>
             <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-[14px] text-emerald-400 shadow-inner shrink-0 mt-2"><ArrowUpRight className="w-5 h-5"/></div>
          </div>
          <p className="text-4xl md:text-5xl font-extrabold text-emerald-400 tracking-tighter mb-2">+₹{summary.income.toFixed(2)}</p>
        </div>

        <div className="glass-card p-6 border-t-2 border-t-rose-500 hover:-translate-y-1 transition-all duration-300 rounded-[24px] shadow-lg relative overflow-hidden group bg-slate-800/40">
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-bl-full -z-10 group-hover:scale-125 transition-transform duration-500"></div>
          <div className="flex justify-between items-start mb-6">
             <div className="space-y-1.5 flex flex-col items-start w-full">
               <h3 className="text-slate-400 font-bold tracking-wider text-[11px] uppercase">Total Expenses</h3>
               {renderChangeBadge(changes.expenseChange, true)}
             </div>
             <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-[14px] text-rose-400 shadow-inner shrink-0 mt-2"><ArrowDownRight className="w-5 h-5"/></div>
          </div>
          <p className="text-4xl md:text-5xl font-extrabold text-rose-400 tracking-tighter mb-2">-₹{summary.expense.toFixed(2)}</p>
        </div>
      </div>

      {/* Advanced Charting Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
         
         {/* Monthly Trend - Line Chart */}
         <div className="col-span-1 lg:col-span-7 glass-card p-6 md:p-8 border border-slate-700/50 rounded-[32px] shadow-[0_8px_30px_rgba(0,0,0,0.4)] bg-slate-800/30">
           <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
             <h3 className="text-xl font-bold text-white tracking-wide flex items-center gap-2"><TrendingUp className="w-6 h-6 text-primary" /> Lifetime Savings Trend</h3>
           </div>
           
           <div className="h-[280px] w-full">
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                 <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                 <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickMargin={12} />
                 <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                 <RechartsTooltip 
                   contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', backdropFilter: 'blur(8px)', boxShadow: '0 4px 20px rgba(0,0,0,0.5)' }}
                   itemStyle={{ fontWeight: 'bold' }}
                 />
                 <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                 <Line type="monotone" dataKey="Income" stroke="#10b981" strokeWidth={4} dot={{ r: 5, strokeWidth: 3, fill: '#0f172a' }} activeDot={{ r: 8, strokeWidth: 0 }} />
                 <Line type="monotone" dataKey="Expense" stroke="#f43f5e" strokeWidth={4} dot={{ r: 5, strokeWidth: 3, fill: '#0f172a' }} activeDot={{ r: 8, strokeWidth: 0 }} />
               </LineChart>
             </ResponsiveContainer>
           </div>
         </div>

         <div className="col-span-1 lg:col-span-5 flex flex-col gap-6">
           
           {/* Current Month Compare - Bar Chart */}
           <div className="glass-card p-6 md:p-8 border border-slate-700/50 rounded-[32px] shadow-[0_8px_30px_rgba(0,0,0,0.4)] bg-slate-800/30 flex-1">
             <h3 className="text-lg font-bold text-white mb-6 tracking-wide">Flow Comparison Over Time</h3>
             <div className="h-[200px] w-full mt-auto">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={trendData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                   <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                   <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickMargin={10} />
                   <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                   <RechartsTooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }} />
                   <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} barSize={20} />
                   <Bar dataKey="Expense" fill="#f43f5e" radius={[6, 6, 0, 0]} barSize={20} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
           </div>

           {/* Category Pie Chart */ }
           <div className="glass-card p-6 md:p-8 border border-slate-700/50 rounded-[32px] shadow-[0_8px_30px_rgba(0,0,0,0.4)] bg-slate-800/30 flex-1 flex flex-col items-center">
             <div className="w-full text-left mb-6">
               <h3 className="text-lg font-bold text-white tracking-wide">Category Split</h3>
               <p className="text-xs text-primary font-bold mt-1 tracking-wider uppercase bg-primary/10 inline-block px-2 py-1 rounded-md">Isolated to {currentMonthLabel}</p>
             </div>
             
             {pieChartData.length === 0 ? (
               <div className="flex bg-slate-800/50 rounded-2xl w-full h-full min-h-[160px] items-center justify-center text-slate-500 font-medium border border-dashed border-slate-700">No expenses recorded.</div>
             ) : (
               <div className="h-[180px] w-full max-w-[300px] relative">
                 <ResponsiveContainer width="100%" height="100%">
                   <PieChart>
                     <Pie data={pieChartData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={6} dataKey="value" stroke="none">
                       {pieChartData.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                       ))}
                     </Pie>
                     <RechartsTooltip formatter={(value) => `₹${value.toFixed(2)}`} contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: 'none', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.5)' }} />
                   </PieChart>
                 </ResponsiveContainer>
                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="text-slate-400 font-bold text-xs uppercase tracking-widest text-center leading-tight">Total<br/>Spend</span>
                 </div>
               </div>
             )}
             
             {/* Custom Mini Legend */}
             {pieChartData.length > 0 && (
               <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-6">
                 {pieChartData.slice(0, 6).map((cat, idx) => (
                   <div key={idx} className="flex items-center gap-2">
                     <span className="w-3 h-3 shrink-0 rounded-full shadow-sm" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}></span>
                     <span className="text-[12px] font-bold text-slate-300 tracking-wide truncate max-w-[120px]" title={cat.name}>{cat.name}</span>
                   </div>
                 ))}
               </div>
             )}
           </div>
         </div>
      </div>

    </div>
  );
}
