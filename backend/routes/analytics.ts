import express from 'express';
import Transaction from '../models/Transaction';
import { protect } from '../middleware/authMiddleware';
import { errorMessage } from '../utils';

const router = express.Router();

// Express 5 types query values as string | ParsedQs | (string | ParsedQs)[]; we only accept strings.
const qs = (value: unknown): string | undefined => (typeof value === 'string' ? value : undefined);

interface MonthlyBucket { monthRaw: string; month: string; Income: number; Expense: number }
interface Insight { id: number; type: string; icon: string; title: string; message: string }
interface DayBucket { income: number; expense: number }
interface CalendarDay extends DayBucket { count: number; transactions: unknown[] }

router.use(protect);

router.get('/summary', async (req, res) => {
  try {
    const month = qs(req.query.month);
    const year = qs(req.query.year);
    const filter = qs(req.query.filter);
    
    const allTransactions = await Transaction.find({ user: req.user?._id.toString() }).sort({ date: 1 });

    let start: Date, end: Date, prevStart: Date, prevEnd: Date, currentLabel: string;

    if (filter === 'all') {
      start = new Date(0);
      end = new Date();
      prevStart = new Date(0);
      prevEnd = new Date();
      currentLabel = 'All Time';
    } else if (filter === 'yearly') {
      const targetYear = year ? parseInt(year) : new Date().getFullYear();
      start = new Date(targetYear, 0, 1);
      end = new Date(targetYear, 11, 31, 23, 59, 59, 999);
      prevStart = new Date(targetYear - 1, 0, 1);
      prevEnd = new Date(targetYear - 1, 11, 31, 23, 59, 59, 999);
      currentLabel = `Year ${targetYear}`;
    } else {
      let targetYear: number, targetMonth: number;
      if (month && month.includes('-')) {
         [targetYear, targetMonth] = month.split('-').map(Number);
      } else {
         const now = new Date();
         targetYear = now.getFullYear();
         targetMonth = now.getMonth() + 1;
      }
      start = new Date(targetYear, targetMonth - 1, 1);
      end = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);
      let prevYear = targetMonth === 1 ? targetYear - 1 : targetYear;
      let prevMonth = targetMonth === 1 ? 12 : targetMonth - 1;
      prevStart = new Date(prevYear, prevMonth - 1, 1);
      prevEnd = new Date(prevYear, prevMonth, 0, 23, 59, 59, 999);
      currentLabel = start.toLocaleString('default', { month: 'long', year: 'numeric' });
    }
    
    const availableMonths = [...new Set(allTransactions.map(t => {
      const d = new Date(t.date);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }))].sort((a,b) => b.localeCompare(a));
    
    if (!filter || filter === 'monthly') {
      let ty: number, tm: number;
      if (month && month.includes('-')) { [ty, tm] = month.split('-').map(Number); } 
      else { const n = new Date(); ty = n.getFullYear(); tm = n.getMonth() + 1; }
      const currentMonthStr = `${ty}-${String(tm).padStart(2, '0')}`;
      if (!availableMonths.includes(currentMonthStr)) availableMonths.unshift(currentMonthStr);
    }

    const currentTransactions = allTransactions.filter(t => t.date >= start && t.date <= end);
    const prevTransactions = allTransactions.filter(t => t.date >= prevStart && t.date <= prevEnd);

    const income = currentTransactions.filter(t => t.type === 'Income').reduce((sum, t) => sum + t.amount, 0);
    const expense = currentTransactions.filter(t => t.type === 'Expense').reduce((sum, t) => sum + t.amount, 0);
    const balance = income - expense;

    const prevIncome = prevTransactions.filter(t => t.type === 'Income').reduce((sum, t) => sum + t.amount, 0);
    const prevExpense = prevTransactions.filter(t => t.type === 'Expense').reduce((sum, t) => sum + t.amount, 0);
    
    const calcChange = (current: number, prev: number) => {
      if (prev === 0) return current > 0 ? 100 : 0;
      return ((current - prev) / prev) * 100;
    };
    
    const incomeChange = calcChange(income, prevIncome);
    const expenseChange = calcChange(expense, prevExpense);
    
    const prevBalance = prevIncome - prevExpense;
    let balanceChange = 0;
    if (prevBalance <= 0 && balance > 0) balanceChange = 100;
    else if (prevBalance > 0) balanceChange = ((balance - prevBalance) / prevBalance) * 100;
    else if (prevBalance === 0 && balance === 0) balanceChange = 0;
    else if (prevBalance < 0 && balance <= 0) balanceChange = ((balance - prevBalance) / Math.abs(prevBalance)) * 100;
    
    const categoryExpenses = currentTransactions.filter(t => t.type === 'Expense').reduce<Record<string, number>>((acc, curr) => {
      const normalizedCategory = curr.category.trim(); 
      acc[normalizedCategory] = (acc[normalizedCategory] || 0) + curr.amount;
      return acc;
    }, {});
    
    const pieChartData = Object.keys(categoryExpenses).map(key => ({
      name: key, value: categoryExpenses[key]
    })).sort((a,b) => b.value - a.value);

    const monthlyDataMap = allTransactions.reduce<Record<string, MonthlyBucket>>((acc, curr) => {
      const d = new Date(curr.date);
      const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!acc[monthStr]) acc[monthStr] = { monthRaw: monthStr, month: d.toLocaleString('default', { month: 'short', year:'2-digit' }), Income: 0, Expense: 0 };
      acc[monthStr][curr.type] += curr.amount;
      return acc;
    }, {});
    
    const trendData = Object.values(monthlyDataMap).sort((a, b) => a.monthRaw.localeCompare(b.monthRaw));

    let highestExpenseMonth = { month: 'N/A', amount: 0 };
    trendData.forEach(m => {
      if (m.Expense > highestExpenseMonth.amount) {
         highestExpenseMonth = { month: m.month, amount: m.Expense };
      }
    });

    res.json({
      summary: { income, expense, balance },
      changes: { incomeChange, expenseChange, balanceChange },
      availableMonths,
      pieChartData,
      trendData,
      highestExpenseMonth,
      currentMonthLabel: currentLabel
    });
  } catch (error) {
    res.status(500).json({ message: errorMessage(error) });
  }
});

// AI INSIGHTS ENGINE
router.get('/insights', async (req, res) => {
  try {
    const selectedMonth = qs(req.query.month);
    let targetYear: number, targetMonth: number;
    if (selectedMonth && selectedMonth.includes('-')) {
       [targetYear, targetMonth] = selectedMonth.split('-').map(Number);
    } else {
       const now = new Date();
       targetYear = now.getFullYear();
       targetMonth = now.getMonth() + 1;
    }

    const startOfMonth = new Date(targetYear, targetMonth - 1, 1);
    const endOfMonth = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);
    
    let prevYear = targetMonth === 1 ? targetYear - 1 : targetYear;
    let prevMonth = targetMonth === 1 ? 12 : targetMonth - 1;
    const startOfPrevMonth = new Date(prevYear, prevMonth - 1, 1);
    const endOfPrevMonth = new Date(prevYear, prevMonth, 0, 23, 59, 59, 999);

    const transactions = await Transaction.find({ user: req.user?._id.toString() });

    const currentT = transactions.filter(t => t.date >= startOfMonth && t.date <= endOfMonth);
    const prevT = transactions.filter(t => t.date >= startOfPrevMonth && t.date <= endOfPrevMonth);

    const insights: Insight[] = [];

    const currIncome = currentT.filter(t => t.type === 'Income').reduce((s,t) => s+t.amount, 0);
    const currExpense = currentT.filter(t => t.type === 'Expense').reduce((s,t) => s+t.amount, 0);
    
    if (currExpense > currIncome && currIncome > 0) {
      insights.push({ id: 1, type: 'danger', icon: 'AlertTriangle', title: 'Over Budget Warning', message: `You have spent ₹${(currExpense - currIncome).toFixed(2)} more than you earned this month.` });
    } else if (currIncome > 0 && currExpense <= currIncome * 0.5) {
      insights.push({ id: 2, type: 'success', icon: 'Award', title: 'Excellent Saver', message: 'Incredible! You have spent less than 50% of your total income this month.' });
    } else {
      insights.push({ id: 3, type: 'info', icon: 'CheckCircle', title: 'Within Budget', message: 'You are maintaining a positive cash flow this month. Keep it up!' });
    }

    const catMapCurr: Record<string, number> = {}, catMapPrev: Record<string, number> = {};
    currentT.filter(t=>t.type==='Expense').forEach(t => catMapCurr[t.category] = (catMapCurr[t.category]||0)+t.amount);
    prevT.filter(t=>t.type==='Expense').forEach(t => catMapPrev[t.category] = (catMapPrev[t.category]||0)+t.amount);
    
    let highestCat = { name: '', amount: 0 };
    let flaggedJump = false;
    
    Object.keys(catMapCurr).forEach(cat => {
      const currAmt = catMapCurr[cat];
      if (currAmt > highestCat.amount) highestCat = { name: cat, amount: currAmt };
      
      const prevAmt = catMapPrev[cat] || 0;
      if (prevAmt > 0) {
         const increase = ((currAmt - prevAmt) / prevAmt) * 100;
         if (increase >= 20 && currAmt > 300) { 
            insights.push({ id: 10 + insights.length, type: 'warning', icon: 'TrendingUp', title: `High ${cat} Spending`, message: `You spent ${increase.toFixed(0)}% more on ${cat} compared to last month!` });
            flaggedJump = true;
         }
      }
    });

    if (highestCat.name) {
      insights.push({ id: 4, type: 'warning', icon: 'Tag', title: 'Top Expense Area', message: `Your highest expense category is ${highestCat.name} at ₹${highestCat.amount.toFixed(2)}.` });
    }

    const today = new Date();
    if (today.getFullYear() === targetYear && today.getMonth() + 1 === targetMonth) {
       const daysInMonth = new Date(targetYear, targetMonth, 0).getDate();
       const remainingDays = daysInMonth - today.getDate() + 1;
       const remainingBalance = currIncome - currExpense;
       
       if (remainingBalance > 0 && remainingDays > 0) {
         const limit = remainingBalance / remainingDays;
         insights.push({ id: 5, type: 'info', icon: 'Calendar', title: 'Daily Spending Limit', message: `You can safely spend ₹${limit.toFixed(0)} per day for the remaining ${remainingDays} days of the month.` });
       }
    }

    const dayMap: Record<string, DayBucket> = {};
    currentT.forEach(t => {
      const d = new Date(t.date).toLocaleString('sv').split(' ')[0]; // YYYY-MM-DD
      if (!dayMap[d]) dayMap[d] = { income: 0, expense: 0 };
      if (t.type === 'Income') dayMap[d].income += t.amount;
      else dayMap[d].expense += t.amount;
    });

    let bestDay = { date: '', amount: 0 }; 
    let worstDay = { date: '', amount: 0 }; 

    Object.keys(dayMap).forEach(d => {
       if (dayMap[d].expense > worstDay.amount) worstDay = { date: d, amount: dayMap[d].expense };
       const netPositive = dayMap[d].income - dayMap[d].expense;
       if (netPositive > bestDay.amount) bestDay = { date: d, amount: netPositive };
    });

    if (worstDay.date) {
      insights.push({ id: 6, type: 'danger', icon: 'ArrowDownCircle', title: 'Highest Outflow Day', message: `Your biggest spending day was ${worstDay.date} with ₹${worstDay.amount.toFixed(2)} drained.` });
    }
    if (bestDay.amount > 0) {
      insights.push({ id: 7, type: 'success', icon: 'ArrowUpCircle', title: 'Best Saving Day', message: `Your best day was ${bestDay.date} netting a massive ₹${bestDay.amount.toFixed(2)}.` });
    }

    res.json(insights);
  } catch (error) { res.status(500).json({ message: errorMessage(error) }) }
});

// CALENDAR ENGINE
router.get('/calendar', async (req, res) => {
  try {
     const selectedMonth = qs(req.query.month);
     let targetYear: number, targetMonth: number;
     if (selectedMonth && selectedMonth.includes('-')) {
        [targetYear, targetMonth] = selectedMonth.split('-').map(Number);
     } else {
        const now = new Date();
        targetYear = now.getFullYear();
        targetMonth = now.getMonth() + 1;
     }

     const startOfMonth = new Date(targetYear, targetMonth - 1, 1);
     const endOfMonth = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);

     const transactions = await Transaction.find({ user: req.user?._id.toString(), date: { $gte: startOfMonth, $lte: endOfMonth } }).sort({ date: -1 });

     const dailyMap: Record<string, CalendarDay> = {};
     transactions.forEach(t => {
        const d = new Date(t.date).toLocaleString('sv').split(' ')[0]; // Ensures localized precise slice YYYY-MM-DD
        if (!dailyMap[d]) dailyMap[d] = { income: 0, expense: 0, count: 0, transactions: [] };
        if (t.type === 'Income') dailyMap[d].income += t.amount;
        else dailyMap[d].expense += t.amount;
        dailyMap[d].count += 1;
        dailyMap[d].transactions.push(t);
     });

     res.json(dailyMap);
  } catch (err) { res.status(500).json({ message: errorMessage(err) }) }
});

// CATEGORY SPECIFIC TRANSACTIONS
router.get('/category-transactions', async (req, res) => {
  try {
    const month = qs(req.query.month);
    const category = qs(req.query.category);
    const filter = qs(req.query.filter);
    const year = qs(req.query.year);
    
    if (!category) {
      return res.status(400).json({ message: 'Category is required' });
    }

    let start: Date, end: Date;
    if (filter === 'all') {
      start = new Date(0);
      end = new Date();
    } else if (filter === 'yearly') {
      const targetYear = year ? parseInt(year) : new Date().getFullYear();
      start = new Date(targetYear, 0, 1);
      end = new Date(targetYear, 11, 31, 23, 59, 59, 999);
    } else {
      let targetYear: number, targetMonth: number;
      if (month && month.includes('-')) {
         [targetYear, targetMonth] = month.split('-').map(Number);
      } else {
         const now = new Date();
         targetYear = now.getFullYear();
         targetMonth = now.getMonth() + 1;
      }
      start = new Date(targetYear, targetMonth - 1, 1);
      end = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);
    }

    const transactions = await Transaction.find({
      user: req.user?._id.toString(),
      category: { $regex: new RegExp(`^${category.trim()}$`, 'i') },
      date: { $gte: start, $lte: end }
    }).sort({ date: -1 });

    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: errorMessage(err) });
  }
});

export default router;
