'use client';

import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAppStore } from '../store/useAppStore';
import { 
  ArrowUpRight, ArrowDownRight, Wallet, TrendingUp, TrendingDown, ChevronDown, Activity, Sparkles, AlertTriangle, Award, CheckCircle, Tag, Calendar, ArrowDownCircle, ArrowUpCircle
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell
} from 'recharts';
import { useThemeStore } from '../store/useThemeStore';
import type { LucideIcon } from 'lucide-react';
import type { AnalyticsData, Insight } from '../types';

const PIE_COLORS = ['#6366f1', '#10b981', '#f43f5e', '#f59e0b', '#8b5cf6', '#0ea5e9'];
const ICON_MAP: Record<string, LucideIcon> = { AlertTriangle, Award, CheckCircle, TrendingUp, Tag, Calendar, ArrowDownCircle, ArrowUpCircle, Activity };

export default function Dashboard() {
  const token = useAppStore(state => state.token);
  const user = useAppStore(state => state.user);
  const firstName = user?.name?.split(' ')[0] || '';
  const { isDark } = useThemeStore();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  // ─── Auto-scroll for insights (mobile only) ───
  const insightsRef = useRef<HTMLDivElement>(null);
  const scrollDir = useRef(1); // 1 = scroll right, -1 = scroll left
  const isUserTouching = useRef(false);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalId = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (insights.length === 0) return;
    // Only auto-scroll on mobile (< 768px)
    if (window.innerWidth >= 768) return;

    // Delay start to ensure the conditional DOM is rendered and ref is attached
    const startDelay = setTimeout(() => {
      const el = insightsRef.current;
      if (!el) return;

      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return; // no overflow, nothing to scroll

      intervalId.current = setInterval(() => {
        if (isUserTouching.current) return; // pause while user is touching

        const el = insightsRef.current;
        if (!el) return;

        const max = el.scrollWidth - el.clientWidth;
        el.scrollLeft += 1 * scrollDir.current;

        // Reverse at edges
        if (el.scrollLeft >= max - 1) scrollDir.current = -1;
        if (el.scrollLeft <= 1) scrollDir.current = 1;
      }, 30); // ~33fps, 1px per tick = smooth subtle drift
    }, 1000);

    return () => {
      clearTimeout(startDelay);
      if (intervalId.current) clearInterval(intervalId.current);
      if (resumeTimer.current) clearTimeout(resumeTimer.current);
    };
  }, [insights]);

  const handleInsightTouchStart = () => {
    isUserTouching.current = true;
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
  };
  const handleInsightTouchEnd = () => {
    resumeTimer.current = setTimeout(() => {
      isUserTouching.current = false;
    }, 3000); // resume after 3 seconds
  };

  // Listen for new transactions added via FloatingAddButton
  useEffect(() => {
    const refresh = () => setRefreshKey(k => k + 1);
    window.addEventListener('transactionAdded', refresh);
    return () => window.removeEventListener('transactionAdded', refresh);
  }, []);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const monthParam = selectedMonth ? `?month=${selectedMonth}` : '';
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
  }, [token, selectedMonth, refreshKey]);

  if (!data) return (
    <div className="flex h-full w-full items-center justify-center pt-32">
      <div className="animate-spin w-10 h-10 border-4 border-indigo-100 dark:border-indigo-900 border-t-indigo-600 rounded-full" />
    </div>
  );

  const { summary, availableMonths, pieChartData, trendData } = data;
  if (!summary) return null;

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return 'Good Morning ☀️';
    if (h >= 12 && h < 18) return 'Good Afternoon 🌤️';
    if (h >= 18 && h < 22) return 'Good Evening 🌙';
    return 'Good Night 🌙'; // 10 PM to 4:59 AM
  };

  // Chart colors for dark mode
  const gridColor = isDark ? '#1f2937' : '#E2E8F0';
  const tickColor = isDark ? '#6b7280' : '#94a3b8';
  const tooltipBg = isDark ? '#1f2937' : '#ffffff';
  const tooltipBorder = isDark ? '#374151' : 'transparent';
  const tooltipLabelColor = isDark ? '#9ca3af' : '#94a3b8';
  const tooltipItemColor = isDark ? '#f1f5f9' : '#0f172a';

  return (
    <div className="flex flex-col px-4 pt-4 pb-10 md:px-0 md:pt-0 space-y-5 animate-in fade-in duration-500">

      {/* ─── Header ─── */}
      <div className="flex justify-between items-center">
        <div>
          <p className="font-semibold text-sm leading-snug">
            <span className="text-slate-500 dark:text-gray-400">{getGreeting()} </span>
            {firstName && (
              <span className="text-indigo-600 dark:text-indigo-400">{firstName}! 👋</span>
            )}
          </p>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Your Overview</h1>
        </div>
        <div className="relative">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="appearance-none bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200 font-semibold py-2 pl-4 pr-9 rounded-2xl shadow-sm focus:outline-none text-sm"
          >
            {availableMonths.map(m => {
              const [y, mm] = m.split('-');
              return <option key={m} value={m}>{new Date(Number(y), Number(mm) - 1).toLocaleString('default', { month: 'short', year: 'numeric' })}</option>;
            })}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-gray-500 pointer-events-none" />
        </div>
      </div>

      {/* Balance Card — always full width */}
      <div className="relative bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-[32px] p-7 text-white shadow-[0_12px_30px_rgba(99,102,241,0.25)] overflow-hidden">
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-indigo-400/20 rounded-full blur-xl" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-1">
            <span className="text-indigo-100 font-medium text-sm">Total Balance</span>
            <Wallet className="w-5 h-5 text-indigo-200" />
          </div>
          <p className="text-4xl md:text-5xl font-extrabold tracking-tight mb-5">₹{summary.balance.toFixed(2)}</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-4 border-t border-white/10">
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-indigo-200 text-xs font-medium">
                <ArrowDownRight className="w-3 h-3" /> Income
              </div>
              <p className="font-bold text-white text-lg">₹{summary.income.toFixed(2)}</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-rose-200 text-xs font-medium">
                <ArrowUpRight className="w-3 h-3" /> Expenses
              </div>
              <p className="font-bold text-white text-lg">₹{summary.expense.toFixed(2)}</p>
            </div>
            <div className="hidden md:block space-y-1">
              <div className="flex items-center gap-1 text-emerald-200 text-xs font-medium">
                <TrendingUp className="w-3 h-3" /> Savings Rate
              </div>
              <p className="font-bold text-white text-lg">
                {summary.income > 0 ? `${Math.round(((summary.income - summary.expense) / summary.income) * 100)}%` : '—'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Smart Insights ─── */}
      {insights.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Smart Insights</h3>
          </div>
          <div
            ref={insightsRef}
            onTouchStart={handleInsightTouchStart}
            onTouchEnd={handleInsightTouchEnd}
            onMouseDown={handleInsightTouchStart}
            onMouseUp={handleInsightTouchEnd}
            className="flex md:grid md:grid-cols-3 overflow-x-auto md:overflow-visible gap-3 pb-2 md:pb-0 no-scrollbar"
          >
            {insights.map((insight, idx) => {
              const InsightIcon = ICON_MAP[insight.icon] || Activity;
              let bgColor = 'bg-blue-50 dark:bg-blue-950/40';
              let iconColor = 'text-blue-500';
              if (insight.type === 'danger') { bgColor = 'bg-rose-50 dark:bg-rose-950/40'; iconColor = 'text-rose-500'; }
              if (insight.type === 'success') { bgColor = 'bg-emerald-50 dark:bg-emerald-950/40'; iconColor = 'text-emerald-500'; }
              if (insight.type === 'warning') { bgColor = 'bg-amber-50 dark:bg-amber-950/40'; iconColor = 'text-amber-500'; }
              return (
                <div key={idx} className={`${bgColor} min-w-[240px] md:min-w-0 rounded-[20px] p-4 border border-[#00000008] dark:border-white/5 flex-shrink-0 md:flex-shrink`}>
                  <div className="flex items-start gap-3">
                    <div className={`p-2 bg-white dark:bg-gray-800 rounded-full shadow-sm ${iconColor} shrink-0`}>
                      <InsightIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white leading-tight">{insight.title}</h4>
                      <p className="text-[11px] text-slate-600 dark:text-gray-400 font-medium leading-relaxed mt-0.5">{insight.message}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── Charts ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 min-w-0">
        
        {/* Spending Breakdown */}
        {pieChartData.length > 0 && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-[24px] shadow-sm border border-slate-100 dark:border-gray-700 min-w-0">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Spending Breakdown</h3>
            <div className="w-full flex flex-col sm:flex-row sm:h-[200px] relative">
              <div className="h-[180px] sm:h-full w-full sm:w-1/2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieChartData} cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={3} dataKey="value" stroke="none">
                      {pieChartData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full sm:w-1/2 flex flex-col justify-center gap-2.5 overflow-y-auto no-scrollbar sm:pl-2 pt-2 sm:pt-0">
                {pieChartData.slice(0, 6).map((cat, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                      <span className="text-xs font-semibold text-slate-700 dark:text-gray-300 truncate max-w-[120px]">{cat.name}</span>
                    </div>
                    <span className="text-xs font-bold text-slate-800 dark:text-white">₹{cat.value.toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Monthly Flow */}
        {trendData && trendData.length > 0 && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-[24px] shadow-sm border border-slate-100 dark:border-gray-700 min-w-0">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Monthly Flow</h3>
              <div className="flex gap-3 text-[10px] font-bold text-slate-500 dark:text-gray-400">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Income</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500 inline-block" /> Expense</span>
              </div>
            </div>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: tickColor, fontWeight: 600 }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: tickColor }} tickFormatter={(v) => `₹${v}`} />
                  <RechartsTooltip
                    cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc', radius: 8 }}
                    contentStyle={{ borderRadius: '14px', border: `1px solid ${tooltipBorder}`, background: tooltipBg, boxShadow: '0 8px 30px rgba(0,0,0,0.15)', padding: '8px 14px' }}
                    itemStyle={{ fontWeight: '600', fontSize: '12px', color: tooltipItemColor }}
                    labelStyle={{ color: tooltipLabelColor, fontSize: '10px' }}
                  />
                  <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="Expense" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
