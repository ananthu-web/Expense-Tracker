import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAppStore } from '../store/useAppStore';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function CalendarView() {
  const token = useAppStore(state => state.token);
  
  // Driving states
  const [currentDate, setCurrentDate] = useState(new Date()); 
  const [dailyMap, setDailyMap] = useState({});
  const [selectedDayISO, setSelectedDayISO] = useState(null);
  const [loading, setLoading] = useState(false);

  // Deriving calendar bounds
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth(); // 0-indexed
  
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const startDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 (Sun) to 6 (Sat)
  
  useEffect(() => {
    const fetchCalendar = async () => {
      setLoading(true);
      try {
        const monthQuery = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
        const res = await axios.get(`/api/analytics/calendar?month=${monthQuery}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setDailyMap(res.data);
      } catch (err) {
        console.error('Failed to fetch calendar heat map', err);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchCalendar();
  }, [currentDate, token]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
    setSelectedDayISO(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
    setSelectedDayISO(null);
  };

  // Rendering Helper for Day Selection
  const buildDayISO = (day) => {
    return `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const selectedData = selectedDayISO ? dailyMap[selectedDayISO] : null;

  return (
    <div className="w-full max-w-full flex flex-col xl:flex-row gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-8">
      
      {/* Stable Calendar Grid Area */}
      <div className="w-full shrink-0 xl:flex-1 glass-card p-4 md:p-8 border border-slate-700/50 rounded-[32px] shadow-[0_8px_30px_rgba(0,0,0,0.4)] bg-slate-800/30 flex flex-col pt-6 overflow-hidden min-h-[500px] md:min-h-[640px]">
         
         <div className="flex justify-between items-center mb-10 px-2 lg:px-4">
           <div className="flex items-center gap-3">
             <div className="p-3 bg-primary/20 text-primary rounded-xl"><CalendarIcon className="w-6 h-6" /></div>
             <div>
               <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h1>
               <p className="text-slate-400 text-xs md:text-sm font-medium mt-1">Tap a day to unwrap transactions.</p>
             </div>
           </div>
           
           <div className="flex gap-2">
             <button onClick={handlePrevMonth} className="p-2 md:p-3 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-[14px] transition-all border border-slate-700/50 shadow-md">
                <ChevronLeft className="w-5 h-5" />
             </button>
             <button onClick={handleNextMonth} className="p-2 md:p-3 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-[14px] transition-all border border-slate-700/50 shadow-md">
                <ChevronRight className="w-5 h-5" />
             </button>
           </div>
         </div>

         <div className="grid grid-cols-7 gap-1 md:gap-4 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
               <div key={day} className="text-center text-[10px] md:text-xs font-bold text-slate-500 tracking-widest uppercase">{day}</div>
            ))}
         </div>

         <div className="grid grid-cols-7 gap-1 md:gap-4 flex-1">
            {Array.from({ length: startDayOfWeek }).map((_, i) => (
               <div key={`empty-${i}`} className="p-2 border border-transparent"></div>
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
               const dayNum = i + 1;
               const iso = buildDayISO(dayNum);
               const data = dailyMap[iso];
               const isSelected = selectedDayISO === iso;
               
               let heatClass = 'bg-slate-800/40 border-slate-700/50 text-slate-300 hover:border-slate-500';
               if (data) {
                 if (data.expense > data.income) heatClass = 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20';
                 else if (data.income >= data.expense && data.income > 0) heatClass = 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20';
                 else heatClass = 'bg-blue-500/10 border-blue-500/30 text-blue-300 hover:bg-blue-500/20'; // Neutral transaction
               }

               return (
                 <button 
                   key={dayNum}
                   onClick={() => setSelectedDayISO(iso)}
                   className={`relative flex flex-col items-center justify-center p-2 md:p-4 rounded-[14px] md:rounded-2xl border transition-all duration-300 min-h-[50px] md:min-h-[80px] shadow-sm ${heatClass} ${isSelected ? 'ring-2 ring-primary scale-[1.05] shadow-[0_0_20px_rgba(59,130,246,0.3)] z-10' : ''}`}
                 >
                   <span className="font-bold text-sm md:text-lg">{dayNum}</span>
                   
                   {/* Heat dots */}
                   {data && (
                     <div className="absolute bottom-1 md:bottom-2 flex gap-1">
                        {data.expense > 0 && <span className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-rose-500 drop-shadow-[0_0_3px_rgba(244,63,94,0.8)]"></span>}
                        {data.income > 0 && <span className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-emerald-500 drop-shadow-[0_0_3px_rgba(16,185,129,0.8)]"></span>}
                     </div>
                   )}
                 </button>
               )
            })}
         </div>
         
         <div className="mt-8 flex justify-center gap-6 border-t border-slate-700/50 pt-6">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest"><span className="w-2.5 h-2.5 bg-rose-500 rounded-full shadow-[0_0_8px_rgba(244,63,94,0.6)]"></span> High Expense</div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest"><span className="w-2.5 h-2.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.6)]"></span> High Income</div>
         </div>
      </div>

      {/* Side Panel: Selected Day Details */}
      {selectedDayISO && (
        <div className="xl:w-[420px] shrink-0 glass-card p-6 md:p-8 border border-slate-700/50 rounded-[32px] shadow-[0_8px_30px_rgba(0,0,0,0.6)] bg-slate-900/60 flex flex-col animate-in slide-in-from-right-8 duration-500">
          <h2 className="text-xl font-extrabold text-white tracking-wide border-b border-slate-700/50 pb-5 mb-6">
            Log: {new Date(selectedDayISO).toLocaleDateString('default', { weekday: 'short', month: 'long', day: 'numeric' })}
          </h2>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-[20px]">
               <div className="flex items-center justify-between mb-1">
                 <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Inflow</span>
                 <ArrowUpRight className="w-4 h-4 text-emerald-400" />
               </div>
               <p className="text-xl font-extrabold text-emerald-400 tracking-tighter">₹{selectedData?.income.toFixed(2) || '0.00'}</p>
            </div>
            <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-[20px]">
               <div className="flex items-center justify-between mb-1">
                 <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Outflow</span>
                 <ArrowDownRight className="w-4 h-4 text-rose-400" />
               </div>
               <p className="text-xl font-extrabold text-rose-400 tracking-tighter">₹{selectedData?.expense.toFixed(2) || '0.00'}</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pr-2">
            <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">Transactions Pipeline</h3>
            {!selectedData || selectedData.transactions.length === 0 ? (
               <div className="h-40 flex items-center justify-center border border-dashed border-slate-700/50 rounded-2xl text-slate-500 font-medium text-sm">No activity recorded on this day.</div>
            ) : (
               <div className="space-y-3">
                 {selectedData.transactions.map(t => (
                   <div key={t._id} className={`p-4 rounded-[18px] flex justify-between items-center shadow-sm ${t.type === 'Expense' ? 'bg-slate-800/80 border border-rose-500/10 hover:border-rose-500/30' : 'bg-slate-800/80 border border-emerald-500/10 hover:border-emerald-500/30'} transition-all`}>
                      <div>
                        <p className="text-white font-bold leading-tight">{t.category}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{t.type}</p>
                      </div>
                      <p className={`font-extrabold tracking-tighter text-lg ${t.type === 'Expense' ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {t.type === 'Expense' ? '-' : '+'}₹{t.amount.toFixed(2)}
                      </p>
                   </div>
                 ))}
               </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
