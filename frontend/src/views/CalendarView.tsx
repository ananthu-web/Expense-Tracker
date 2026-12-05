'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { useAppStore } from '../store/useAppStore';
import { ChevronLeft, ChevronRight, ArrowUpRight, ArrowDownRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { DailyMap, Transaction } from '../types';

const DAYS_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function CalendarView() {
  const token = useAppStore(state => state.token);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [dailyMap, setDailyMap] = useState<DailyMap>({});
  const [selectedDayISO, setSelectedDayISO] = useState<string | null>(null);

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const startDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();

  useEffect(() => {
    const fetchCalendar = async () => {
      try {
        const monthQuery = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
        const res = await axios.get(`/api/analytics/calendar?month=${monthQuery}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setDailyMap(res.data);
      } catch (err) {
        console.error('Failed to fetch calendar', err);
      }
    };
    if (token) fetchCalendar();
  }, [currentDate, currentMonth, currentYear, token]);

  const buildDayISO = (day: number) =>
    `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const selectedData = selectedDayISO ? dailyMap[selectedDayISO] : null;

  const CalendarGrid = () => (
    <div className="bg-white dark:bg-gray-800 rounded-b-[32px] md:rounded-[32px] px-5 pt-8 pb-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:shadow-none dark:border dark:border-gray-700 shrink-0">
      {/* Month nav */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h1>
          <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">Tap a day to see activity.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { setCurrentDate(new Date(currentYear, currentMonth - 1, 1)); setSelectedDayISO(null); }}
            className="p-2 bg-slate-50 dark:bg-gray-700 hover:bg-slate-100 dark:hover:bg-gray-600 text-slate-600 dark:text-gray-300 rounded-full border border-slate-100 dark:border-gray-600 transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => { setCurrentDate(new Date(currentYear, currentMonth + 1, 1)); setSelectedDayISO(null); }}
            className="p-2 bg-slate-50 dark:bg-gray-700 hover:bg-slate-100 dark:hover:bg-gray-600 text-slate-600 dark:text-gray-300 rounded-full border border-slate-100 dark:border-gray-600 transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {DAYS_SHORT.map((d, i) => (
          <div key={i} className="text-center text-[10px] font-bold text-slate-400 dark:text-gray-500">{d}</div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-y-2 gap-x-1">
        {Array.from({ length: startDayOfWeek }).map((_, i) => (
          <div key={`e-${i}`} className="h-12" />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const dayNum = i + 1;
          const iso = buildDayISO(dayNum);
          const d = dailyMap[iso];
          const isSelected = selectedDayISO === iso;
          const isToday = iso === new Date().toISOString().split('T')[0];

          let cellClass = 'bg-transparent text-slate-700 dark:text-gray-300 font-semibold';
          if (d?.expense > d?.income) cellClass = 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-bold';
          else if (d?.income >= d?.expense && d?.income > 0) cellClass = 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold';
          else if (d) cellClass = 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold';

          return (
            <button
              key={dayNum}
              onClick={() => setSelectedDayISO(iso)}
              className={`relative flex flex-col items-center justify-center rounded-2xl h-12 transition-all duration-200 ${cellClass}
                ${isSelected ? 'ring-2 ring-indigo-500 dark:ring-indigo-400 ring-offset-2 dark:ring-offset-gray-800 scale-105 shadow-md z-10' : ''}
                ${isToday && !isSelected ? 'ring-1 ring-indigo-300 dark:ring-indigo-600' : ''}`}
            >
              <span className="text-[14px] leading-none">{dayNum}</span>
              {d && (
                <div className="absolute bottom-1.5 flex gap-0.5">
                  {d.expense > 0 && <span className="w-1 h-1 rounded-full bg-rose-400" />}
                  {d.income > 0 && <span className="w-1 h-1 rounded-full bg-emerald-400" />}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-5 flex flex-wrap justify-center gap-3 md:gap-5 border-t border-slate-100 dark:border-gray-700 pt-4">
        <div className="flex items-center gap-1.5 md:gap-2 text-[10px] font-bold text-slate-500 dark:text-gray-500 uppercase tracking-wide shrink-0">
          <span className="w-2 h-2 bg-rose-400 rounded-full" /> Spending
        </div>
        <div className="flex items-center gap-1.5 md:gap-2 text-[10px] font-bold text-slate-500 dark:text-gray-500 uppercase tracking-wide shrink-0">
          <span className="w-2 h-2 bg-emerald-400 rounded-full" /> Income
        </div>
        <div className="flex items-center gap-1.5 md:gap-2 text-[10px] font-bold text-slate-500 dark:text-gray-500 uppercase tracking-wide shrink-0">
          <span className="w-4 h-3 border border-indigo-300 dark:border-indigo-600 rounded-sm inline-block" /> Today
        </div>
      </div>
    </div>
  );

  const DayDetail = ({ inPanel = false }) => {
    if (!selectedDayISO) return null;
    return (
      <div className={inPanel ? 'h-full flex flex-col' : ''}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">
            {new Date(selectedDayISO).toLocaleDateString('default', { weekday: 'long', month: 'short', day: 'numeric' })}
          </h2>
          <button onClick={() => setSelectedDayISO(null)} className="p-1.5 bg-slate-100 dark:bg-gray-700 hover:bg-slate-200 dark:hover:bg-gray-600 rounded-full text-slate-600 dark:text-gray-300 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-white dark:bg-gray-700 border border-emerald-100 dark:border-emerald-900/30 p-4 rounded-3xl shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-gray-400">Income</span>
              <ArrowUpRight className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="text-xl font-bold text-emerald-500">₹{selectedData?.income.toFixed(2) || '0.00'}</p>
          </div>
          <div className="bg-white dark:bg-gray-700 border border-rose-100 dark:border-rose-900/30 p-4 rounded-3xl shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-gray-400">Expense</span>
              <ArrowDownRight className="w-4 h-4 text-rose-500" />
            </div>
            <p className="text-xl font-bold text-rose-500">₹{selectedData?.expense.toFixed(2) || '0.00'}</p>
          </div>
        </div>

        <div className={`bg-white dark:bg-gray-700 p-5 rounded-3xl border border-slate-100 dark:border-gray-600 shadow-sm ${inPanel ? 'flex-1 overflow-y-auto no-scrollbar' : ''}`}>
          <h3 className="text-xs font-bold text-slate-400 dark:text-gray-400 uppercase tracking-widest mb-4">Transactions</h3>
          {!selectedData || selectedData.transactions.length === 0 ? (
            <div className="py-10 text-center text-slate-400 dark:text-gray-500 text-sm">No activity today.</div>
          ) : (
            <div className="space-y-0">
              {selectedData.transactions.map(t => (
                <div key={t._id} className="flex justify-between items-center py-3 border-b border-slate-50 dark:border-gray-600 last:border-0 min-w-0 gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-slate-800 dark:text-white font-bold text-sm truncate">{t.category}</p>
                    {t.notes && <p className="text-[11px] font-medium text-slate-500 dark:text-gray-400 mt-0.5 line-clamp-1">{t.notes}</p>}
                    <p className="text-[10px] text-slate-300 dark:text-gray-600 font-bold uppercase mt-1">{t.type}</p>
                  </div>
                  <p className={`font-bold text-base shrink-0 ${t.type === 'Expense' ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {t.type === 'Expense' ? '-' : '+'}₹{t.amount.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* ── MOBILE: bottom sheet ── */}
      <div className="md:hidden flex flex-col h-full bg-slate-50 dark:bg-gray-900 relative">
        <CalendarGrid />
        
        {createPortal(
          <AnimatePresence>
            {selectedDayISO && (
              <>
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm z-[80] md:hidden"
                  onClick={() => setSelectedDayISO(null)}
                />
                
                {/* Bottom Sheet */}
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', damping: 28, stiffness: 320 }}
                  className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white dark:bg-gray-900 rounded-t-3xl z-[90] shadow-2xl border-t border-slate-100 dark:border-gray-700 md:hidden max-h-[85vh] flex flex-col"
                  style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}
                >
                  <div className="p-5 pt-4 flex-1 overflow-y-auto no-scrollbar flex flex-col">
                    {/* Drag handle */}
                    <div className="w-10 h-1 bg-slate-200 dark:bg-gray-700 rounded-full mx-auto mb-4 shrink-0" />
                    
                    <DayDetail inPanel />
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}
      </div>

      {/* ── DESKTOP: side-by-side ── */}
      <div className="hidden md:flex gap-6 items-start h-full animate-in fade-in duration-500">
        <div className="flex-1 min-w-0">
          <CalendarGrid />
        </div>
        <div className="w-[340px] xl:w-[380px] shrink-0 bg-white dark:bg-gray-800 rounded-[32px] p-6 shadow-sm border border-slate-100 dark:border-gray-700 min-h-[500px] flex flex-col">
          {selectedDayISO ? (
            <DayDetail inPanel />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/40 rounded-3xl flex items-center justify-center mb-4">
                <ChevronRight className="w-8 h-8 text-indigo-300 dark:text-indigo-700" />
              </div>
              <p className="font-bold text-slate-700 dark:text-white">Select a Day</p>
              <p className="text-sm text-slate-400 dark:text-gray-500 mt-1 max-w-[180px]">Click any date on the calendar to see its transactions.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
