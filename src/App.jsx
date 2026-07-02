import React, { useState, useEffect, useMemo } from 'react';
import { Coffee, Utensils, ChefHat, Store, Trash2, Edit2, Sunrise, Sun, Moon, MapPin, PlusCircle, X, Bus, BookOpen, Wallet, Smartphone, Coins, HandCoins, Home, Users, CalendarDays, TrendingUp, TrendingDown, PiggyBank, Target, BarChart, Sliders, RefreshCw, ArrowLeft, CheckCircle, List, Activity } from 'lucide-react';

// --- HELPER TO SCRUB CORRUPTED DATA ---
const getSafeNum = (val) => {
  const num = Number(val);
  return Number.isFinite(num) ? num : 0;
};

export default function App() {
  // --- CORE VIEW STATE ---
  const [currentScreen, setCurrentScreen] = useState('dashboard'); // 'dashboard', 'history', 'chart', 'avg'

  // --- THEME STATE ---
  const [isDarkMode, setIsDarkMode] = useState(() => JSON.parse(localStorage.getItem('tracker_dark_mode')) || false);

  // --- LOCAL STORAGE INITIALIZATION ---
  const [expenses, setExpenses] = useState(() => JSON.parse(localStorage.getItem('tracker_expenses')) || []);
  const [balances, setBalances] = useState(() => JSON.parse(localStorage.getItem('tracker_balances')) || { gpay: 0, cash: 0 });
  const [budgets, setBudgets] = useState(() => JSON.parse(localStorage.getItem('tracker_budgets')) || []);

  // --- SAFE BALANCES ---
  const safeGpay = getSafeNum(balances.gpay);
  const safeCash = getSafeNum(balances.cash);

  // --- FORM & UI STATES ---
  const [editingId, setEditingId] = useState(null);
  const [category, setCategory] = useState('Breakfast');
  const [location, setLocation] = useState('Mess');
  const [paymentMethod, setPaymentMethod] = useState('GPay'); 
  const [foodItem, setFoodItem] = useState('');
  const [amount, setAmount] = useState('');
  
  // --- ROOMMATE SPLIT & SETTLEMENT STATES ---
  const [isSplit, setIsSplit] = useState(false);
  const [splitPaidBy, setSplitPaidBy] = useState('You'); 
  const [showSettleOptions, setShowSettleOptions] = useState(false); // Controls the settle up method sub-menu

  const [showSnack, setShowSnack] = useState(false);
  const [snackItem, setSnackItem] = useState('');
  const [snackAmount, setSnackAmount] = useState('');

  const [showWalletEdit, setShowWalletEdit] = useState(false);
  const [editGpay, setEditGpay] = useState('');
  const [editCash, setEditCash] = useState('');

  const [showBudgetEdit, setShowBudgetEdit] = useState(false);
  const [newBudget, setNewBudget] = useState({ name: '', amount: '' });

  // --- TIME FORMATTING HELPERS ---
  const monthFormatter = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' });
  const getMonthStr = (timestamp) => monthFormatter.format(new Date(timestamp));
  const currentMonthStr = getMonthStr(Date.now());
  const todayStr = new Date().toLocaleDateString();

  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);

  // --- SYNC TO STORAGE ---
  useEffect(() => {
    localStorage.setItem('tracker_expenses', JSON.stringify(expenses));
    localStorage.setItem('tracker_balances', JSON.stringify({ gpay: safeGpay, cash: safeCash }));
    localStorage.setItem('tracker_budgets', JSON.stringify(budgets));
    localStorage.setItem('tracker_dark_mode', JSON.stringify(isDarkMode));
  }, [expenses, safeGpay, safeCash, budgets, isDarkMode]);

  // --- OPTIMIZED CALCULATIONS ---
  const spentToday = useMemo(() => {
    return expenses
      .filter(e => e.category !== 'Income' && e.category !== 'Settlement' && new Date(e.id).toLocaleDateString() === todayStr)
      .reduce((total, item) => total + getSafeNum(item.amount), 0);
  }, [expenses, todayStr]);

  const allMonths = useMemo(() => {
    return [...new Set([currentMonthStr, ...expenses.map(e => getMonthStr(e.id))])];
  }, [expenses, currentMonthStr]);

  const monthlyRecords = useMemo(() => {
    return expenses.filter(e => getMonthStr(e.id) === selectedMonth);
  }, [expenses, selectedMonth]);
  
  const { monthlyIncome, monthlySpend, monthlySaved, uniqueDaysLogged, weeklyAvg } = useMemo(() => {
    const inc = monthlyRecords.filter(e => e.category === 'Income').reduce((sum, e) => sum + getSafeNum(e.amount), 0);
    const spd = monthlyRecords.filter(e => e.category !== 'Income' && e.category !== 'Settlement').reduce((sum, e) => sum + getSafeNum(e.amount), 0);
    const days = [...new Set(monthlyRecords.filter(e => e.category !== 'Income' && e.category !== 'Settlement').map(e => new Date(e.id).toLocaleDateString()))].length;
    const dAvg = days > 0 ? (spd / days) : spd;
    return {
      monthlyIncome: inc,
      monthlySpend: spd,
      monthlySaved: inc - spd,
      uniqueDaysLogged: days,
      weeklyAvg: Math.round(dAvg * 7)
    };
  }, [monthlyRecords]);

  // --- AUTOMATED ROOMMATE LEDGER CALCULATIONS ---
  const roommateLedgerBalance = useMemo(() => {
    return expenses
      .filter(e => e.isSplit && e.category !== 'Income')
      .reduce((net, e) => {
        if (e.category === 'Settlement') {
          const val = e.settlementValue !== undefined ? e.settlementValue : (e.splitPaidBy === 'Roommate' ? -getSafeNum(e.amount) : getSafeNum(e.amount));
          return net + getSafeNum(val);
        }
        const share = getSafeNum(e.amount); 
        if (e.splitPaidBy === 'You' || !e.splitPaidBy) {
          return net + share; 
        } else {
          return net - share; 
        }
      }, 0);
  }, [expenses]);

  const breakdownData = useMemo(() => {
    const categories = ['Breakfast', 'Lunch', 'Snacks', 'Dinner', 'Travel', 'Academics', 'Rent/Bills'];
    return categories.map(cat => ({
      name: cat,
      val: monthlyRecords.filter(e => e.category === cat).reduce((acc, curr) => acc + getSafeNum(curr.amount), 0)
    })).filter(d => d.val > 0).sort((a, b) => b.val - a.val);
  }, [monthlyRecords]);

  // --- EVENT HANDLERS ---
  const handleCategoryChange = (cat) => {
    setCategory(cat);
    if (cat === 'Lunch') setLocation('Canteen');
    else if (cat === 'Snacks') setLocation('Outside');
    else if (cat === 'Travel') setLocation('Normal Govt');
    else if (cat === 'Academics') setLocation('Print/Xerox');
    else if (cat === 'Income') setLocation('Parents');
    else if (cat === 'Rent/Bills') setLocation('House Rent');
    else setLocation('Mess'); 
    cancelEdit();
  };

  const updateWalletBalance = (e) => {
    e.preventDefault();
    setBalances({ 
      gpay: editGpay === '' ? safeGpay : getSafeNum(editGpay), 
      cash: editCash === '' ? safeCash : getSafeNum(editCash) 
    });
    setEditGpay('');
    setEditCash('');
    setShowWalletEdit(false);
  };

  const addBudget = () => {
    if (!newBudget.name || !newBudget.amount) return;
    setBudgets([...budgets, { ...newBudget, id: Date.now(), amount: parseFloat(newBudget.amount) }]);
    setNewBudget({ name: '', amount: '' });
  };

  const deleteBudget = (id) => setBudgets(budgets.filter(b => b.id !== id));

  const handleLogExpense = (e) => {
    e.preventDefault();
    let rawAmount = parseFloat(amount);
    let halfShare = rawAmount / 2;
    let finalAmount = location === 'Homecooked' ? 0 : (isSplit ? halfShare : rawAmount);
    let finalName = location === 'Homecooked' ? 'Homecooked Meal' : foodItem;
    
    if (location !== 'Homecooked' && (!finalName || isNaN(finalAmount))) return;

    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const isIncome = category === 'Income';

    if (editingId) {
      const oldExpense = expenses.find(ex => ex.id === editingId);
      let newGpay = safeGpay;
      let newCash = safeCash;
      
      const oldImpact = oldExpense.category === 'Income' ? -getSafeNum(oldExpense.amount) : getSafeNum(oldExpense.amount);
      if (oldExpense.paymentMethod === 'GPay') newGpay += oldImpact;
      else if (oldExpense.paymentMethod === 'Cash') newCash += oldImpact;

      const newImpact = isIncome ? finalAmount : -finalAmount;
      if (paymentMethod === 'GPay') newGpay += newImpact;
      else if (paymentMethod === 'Cash') newCash += newImpact;

      setBalances({ gpay: newGpay, cash: newCash });
      setExpenses(expenses.map(ex => ex.id === editingId ? { ...ex, category, location, name: finalName, amount: finalAmount, paymentMethod, isSplit, splitPaidBy } : ex));
      cancelEdit();
      return;
    }

    const timestamp = Date.now();
    const newLogs = [{ id: timestamp, category, location, name: finalName, amount: finalAmount, time: timeString, paymentMethod, isSplit, splitPaidBy }];
    
    let walletImpact = 0;
    if (!isIncome && location !== 'Homecooked') {
      if (isSplit) {
        walletImpact = splitPaidBy === 'You' ? rawAmount : 0; 
      } else {
        walletImpact = rawAmount;
      }
    }

    if (!isIncome && !['Travel', 'Academics', 'Rent/Bills'].includes(category) && location !== 'Homecooked' && showSnack && snackItem && !isNaN(parseFloat(snackAmount))) {
      let rawSnack = parseFloat(snackAmount);
      let snackShare = rawSnack / 2;
      let parsedSnack = isSplit ? snackShare : rawSnack;
      newLogs.push({ id: timestamp + 1, category, location, name: snackItem + ' (Snack)', amount: parsedSnack, time: timeString, paymentMethod, isSplit, splitPaidBy });
      walletImpact += isSplit ? (splitPaidBy === 'You' ? rawSnack : 0) : rawSnack;
    }
    
    setBalances(prev => ({
      ...prev,
      [paymentMethod.toLowerCase()]: getSafeNum(prev[paymentMethod.toLowerCase()]) + (isIncome ? rawAmount : -walletImpact)
    }));

    setExpenses([...newLogs, ...expenses]);
    setSelectedMonth(currentMonthStr);
    cancelEdit(); 
  };

  // --- DYNAMIC TARGETED SETTLEMENT CHOICE METHOD LOGIC ---
  const handleConfirmSettlement = (methodChoice) => {
    if (roommateLedgerBalance === 0 || isNaN(roommateLedgerBalance)) return;
    const timestamp = Date.now();
    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const isRoommatePayingMe = roommateLedgerBalance > 0;
    const absAmt = Math.abs(roommateLedgerBalance);

    const settlementLog = {
      id: timestamp,
      category: 'Settlement',
      location: methodChoice, // Records whether it went via GPay or Cash
      name: isRoommatePayingMe ? `Roommate Settled via ${methodChoice}` : `You Settled via ${methodChoice}`,
      amount: absAmt,
      time: timeString,
      paymentMethod: methodChoice, 
      isSplit: true,
      splitPaidBy: isRoommatePayingMe ? 'Roommate' : 'You',
      settlementValue: isRoommatePayingMe ? -absAmt : absAmt 
    };

    // Route the transaction directly to whichever target wallet layout was selected
    setBalances(prev => ({
      ...prev,
      [methodChoice.toLowerCase()]: getSafeNum(prev[methodChoice.toLowerCase()]) + (isRoommatePayingMe ? absAmt : -absAmt)
    }));

    setExpenses([settlementLog, ...expenses]);
    setShowSettleOptions(false); // Close the option drawer view
  };

  const startEdit = (expense) => {
    setEditingId(expense.id);
    setCategory(expense.category);
    setLocation(expense.location);
    setPaymentMethod(expense.paymentMethod || 'GPay');
    setFoodItem(expense.name.replace(' (Snack)', ''));
    setAmount((expense.isSplit ? expense.amount * 2 : expense.amount).toString());
    setIsSplit(expense.isSplit || false);
    setSplitPaidBy(expense.splitPaidBy || 'You');
    setShowSnack(false);
    setCurrentScreen('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null); setFoodItem(''); setAmount(''); setSnackItem(''); setSnackAmount(''); setShowSnack(false); setIsSplit(false); setSplitPaidBy('You');
  };

  const deleteExpense = (idToRemove) => {
    const expenseToDelete = expenses.find(e => e.id === idToRemove);
    if (expenseToDelete) {
      if (expenseToDelete.category === 'Settlement') {
         const isRoommatePayingMe = expenseToDelete.splitPaidBy === 'Roommate';
         const pMethod = expenseToDelete.paymentMethod || 'Cash';
         setBalances(prev => ({
           ...prev,
           [pMethod.toLowerCase()]: getSafeNum(prev[pMethod.toLowerCase()]) - (isRoommatePayingMe ? getSafeNum(expenseToDelete.amount) : -getSafeNum(expenseToDelete.amount))
         }));
      } else {
         const isIncome = expenseToDelete.category === 'Income';
         let reverseAmount = 0;
         if (expenseToDelete.isSplit) {
           reverseAmount = expenseToDelete.splitPaidBy === 'You' ? getSafeNum(expenseToDelete.amount) * 2 : 0;
         } else {
           reverseAmount = getSafeNum(expenseToDelete.amount);
         }
         setBalances(prev => ({
           ...prev,
           [expenseToDelete.paymentMethod.toLowerCase()]: getSafeNum(prev[expenseToDelete.paymentMethod.toLowerCase()]) + (isIncome ? -getSafeNum(expenseToDelete.amount) : reverseAmount)
         }));
      }
    }
    setExpenses(expenses.filter(e => e.id !== idToRemove));
  };

  const categoryOptions = [
    { id: 'Income', icon: <HandCoins size={18} /> },
    { id: 'Breakfast', icon: <Sunrise size={18} /> },
    { id: 'Lunch', icon: <Sun size={18} /> },
    { id: 'Snacks', icon: <Coffee size={18} /> },
    { id: 'Dinner', icon: <Moon size={18} /> },
    { id: 'Rent/Bills', icon: <Home size={18} /> },
    { id: 'Travel', icon: <Bus size={18} /> },
    { id: 'Academics', icon: <BookOpen size={18} /> }
  ];

  const getLocationOptions = () => {
    if (category === 'Income') return ['Parents', 'Friend', 'Cashback', 'Other'];
    if (category === 'Rent/Bills') return ['House Rent', 'Electricity', 'Water', 'Wifi'];
    if (category === 'Travel') return ['SETC AC', 'SETC Non-AC', 'Normal Govt'];
    if (category === 'Academics') return ['Print/Xerox', 'Stationery', 'Binding'];
    if (category === 'Lunch') return ['Canteen', 'Homecooked'];
    if (category === 'Snacks') return ['Canteen', 'Outside'];
    if (category === 'Dinner') return ['Mess', 'Outside', 'Homecooked'];
    return ['Mess', 'Canteen']; 
  };

  return (
    <div className={`min-h-screen flex justify-center items-start sm:pt-10 font-sans pb-24 transition-colors duration-300 ${isDarkMode ? 'bg-slate-950' : 'bg-slate-100'}`}>
      <div className={`w-full max-w-md sm:rounded-3xl shadow-xl overflow-hidden min-h-screen sm:min-h-[85vh] flex flex-col border transition-colors duration-300 relative ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        
        {/* =========================================
            SCREEN 4: AVERAGES (AVG) PANEL
        ========================================= */}
        {currentScreen === 'avg' && (
          <div className="flex flex-col flex-1 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="bg-slate-900 text-white p-6 pb-5 flex items-center justify-between shrink-0 relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-blue-500 opacity-20 blur-2xl"></div>
              <div>
                <h2 className="text-slate-400 text-xs font-bold tracking-wide uppercase">Avg Panel</h2>
                <p className="text-2xl font-black text-emerald-400">{selectedMonth}</p>
              </div>
            </div>

            <div className="p-6 space-y-4 flex-1 overflow-y-auto">
              <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <TrendingDown size={18} className="text-red-400" />
                    <span className={`text-xs font-bold uppercase tracking-wide ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Monthly Spend</span>
                  </div>
                </div>
                <p className={`text-4xl font-black tracking-tight ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>₹{monthlySpend}</p>
              </div>

              <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <PiggyBank size={18} className="text-blue-500" />
                    <span className={`text-xs font-bold uppercase tracking-wide ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Monthly Saved</span>
                  </div>
                </div>
                <p className={`text-4xl font-black tracking-tight ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>₹{monthlySaved}</p>
              </div>

              <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Activity size={18} className="text-yellow-500" />
                    <span className={`text-xs font-bold uppercase tracking-wide ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Weekly Avg Spend</span>
                  </div>
                </div>
                <p className={`text-4xl font-black tracking-tight ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>₹{weeklyAvg}</p>
              </div>
            </div>
          </div>
        )}

        {/* =========================================
            SCREEN 3: CHART PANEL
        ========================================= */}
        {currentScreen === 'chart' && (
          <div className="flex flex-col flex-1 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="bg-slate-900 text-white p-6 pb-5 flex items-center justify-between shrink-0 relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-purple-500 opacity-20 blur-2xl"></div>
              <div>
                <h2 className="text-slate-400 text-xs font-bold tracking-wide uppercase">Visual Chart</h2>
                <p className="text-2xl font-black text-purple-400">{selectedMonth}</p>
              </div>
            </div>

            <div className="p-6 flex-1 overflow-y-auto">
              {breakdownData.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-sm">Not enough data to chart.</div>
              ) : (
                <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-slate-800/30 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                  <h3 className={`text-xs font-bold uppercase tracking-wider mb-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Category Breakdown</h3>
                  
                  {/* CSS Vertical Bar Chart */}
                  <div className="h-64 flex items-end justify-around gap-2 mt-4 pb-2 border-b border-slate-700/20">
                    {breakdownData.map((d, i) => {
                      const maxVal = Math.max(...breakdownData.map(item => item.val));
                      const heightPercent = Math.max((d.val / maxVal) * 100, 5); 
                      return (
                        <div key={d.name} className="flex flex-col items-center w-full group relative">
                          <div className="absolute -top-8 bg-slate-800 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                            ₹{d.val}
                          </div>
                          <div className={`w-full max-w-[40px] rounded-t-md transition-all duration-1000 ${i % 2 === 0 ? 'bg-indigo-500' : 'bg-blue-400'}`} style={{ height: `${heightPercent}%` }}></div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* X-Axis Labels */}
                  <div className="flex items-start justify-around gap-2 mt-3">
                    {breakdownData.map(d => (
                      <div key={`label-${d.name}`} className="flex flex-col items-center w-full">
                        <span className={`text-[9px] font-bold text-center break-words w-full leading-tight ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{d.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================
            SCREEN 2: HISTORY PANEL
        ========================================= */}
        {currentScreen === 'history' && (
          <div className="flex flex-col flex-1 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="bg-slate-900 text-white p-6 pb-5 flex items-center justify-between shrink-0 relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-emerald-500 opacity-20 blur-2xl"></div>
              <div>
                <h2 className="text-slate-400 text-xs font-bold tracking-wide uppercase">Transaction Ledger</h2>
                <div className="flex items-center gap-3">
                  <p className="text-2xl font-black text-emerald-400">{selectedMonth}</p>
                  <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="bg-slate-800 text-white text-xs py-1 px-2 rounded outline-none border border-slate-700">
                    {allMonths.map(month => <option key={month} value={month}>{month}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className={`p-4 flex-1 overflow-y-auto ${isDarkMode ? 'bg-slate-950' : 'bg-slate-50'}`}>
              {expenses && monthlyRecords.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-sm">No history found for this month.</div>
              ) : (
                <div className="space-y-3">
                  {monthlyRecords.map((expense) => (
                    <div key={expense.id} className={`flex items-center justify-between p-3 border shadow-sm rounded-xl transition-colors duration-300 ${isDarkMode ? 'bg-slate-900 border-slate-800/60 shadow-black/20' : 'bg-white border-slate-100'}`}>
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 relative ${expense.category === 'Income' ? (isDarkMode ? 'bg-emerald-950/50 text-emerald-400' : 'bg-emerald-100 text-emerald-600') : expense.category === 'Settlement' ? 'bg-indigo-100 text-indigo-600' : (isDarkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500')}`}>
                          {expense.category === 'Income' && <HandCoins size={18} />}
                          {expense.category === 'Academics' && <BookOpen size={18} />}
                          {expense.category === 'Travel' && <Bus size={18} />}
                          {expense.category === 'Rent/Bills' && <Home size={18} />}
                          {expense.category === 'Settlement' && <CheckCircle size={18} />}
                          {['Breakfast', 'Lunch', 'Snacks', 'Dinner'].includes(expense.category) && expense.location === 'Mess' && <Utensils size={18} />}
                          {['Breakfast', 'Lunch', 'Snacks', 'Dinner'].includes(expense.category) && expense.location === 'Canteen' && <Store size={18} />}
                          {['Breakfast', 'Lunch', 'Snacks', 'Dinner'].includes(expense.category) && expense.location === 'Homecooked' && <ChefHat size={18} />}
                          {['Breakfast', 'Lunch', 'Snacks', 'Dinner'].includes(expense.category) && expense.location === 'Outside' && <MapPin size={18} />}
                          {expense.amount > 0 && <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[10px] text-white ${expense.paymentMethod === 'GPay' ? 'bg-blue-500' : 'bg-emerald-500'}`}>{expense.paymentMethod === 'GPay' ? <Smartphone size={10}/> : <Coins size={10}/>}</div>}
                        </div>
                        <div className="overflow-hidden pr-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className={`font-bold text-sm truncate max-w-full ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{expense.name}</p>
                            {expense.isSplit && <span className="bg-indigo-100 text-indigo-700 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider shrink-0">Split</span>}
                            {expense.isSplit && expense.category !== 'Settlement' && (
                              <span className={`text-[8px] px-1 rounded font-medium shrink-0 ${expense.splitPaidBy === 'Roommate' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                {expense.splitPaidBy === 'Roommate' ? 'They Paid' : 'You Paid'}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 font-medium truncate">{expense.category} • {expense.location} • {new Date(expense.id).toLocaleDateString()} {expense.time}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                        <span className={`font-bold text-sm mr-1 ${expense.category === 'Income' || expense.category === 'Settlement' ? 'text-emerald-500' : expense.amount === 0 ? 'text-emerald-500' : (isDarkMode ? 'text-slate-200' : 'text-slate-800')}`}>
                          {expense.category === 'Income' ? `+₹${expense.amount}` : expense.category === 'Settlement' ? 'Settled' : expense.amount === 0 ? 'Free' : `₹${expense.amount}`}
                        </span>
                        <button type="button" onClick={() => startEdit(expense)} className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"><Edit2 size={16} /></button>
                        <button type="button" onClick={() => deleteExpense(expense.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={16} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================
            SCREEN 1: DEFAULT MAIN DASHBOARD VIEW
        ========================================= */}
        {currentScreen === 'dashboard' && (
          <div className="flex flex-col flex-1 animate-in fade-in slide-in-from-left-2 duration-300">
            {/* Header - Today's Total Spend */}
            <div className="bg-slate-900 text-white p-6 pb-4 relative shrink-0 z-20">
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-slate-800 opacity-50 blur-2xl"></div>
              
              <div className="flex justify-between items-center mb-1 relative z-20">
                <h2 className="text-slate-400 text-sm font-medium tracking-wide uppercase">Spent Today</h2>
                
                {/* TOP CONTEXTUAL ACTIONS TOOLBAR */}
                <div className="flex items-center gap-1.5 relative">
                  <button 
                    onClick={() => setShowWalletEdit(!showWalletEdit)} 
                    type="button"
                    className={`p-1.5 rounded-xl border transition-colors flex items-center justify-center ${showWalletEdit ? 'bg-blue-500/20 border-blue-500/50 text-blue-400' : 'bg-slate-800 text-slate-300 hover:text-white border-slate-700'}`}
                    title="Adjust Balances"
                  >
                    <RefreshCw size={16} />
                  </button>

                  <button 
                    onClick={() => setShowBudgetEdit(!showBudgetEdit)} 
                    type="button"
                    className={`p-1.5 rounded-xl border transition-colors flex items-center justify-center ${showBudgetEdit ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-400' : 'bg-slate-800 text-slate-300 hover:text-white border-slate-700'}`}
                    title="Configure Budgets"
                  >
                    <Sliders size={16} />
                  </button>

                  <button 
                    onClick={() => setIsDarkMode(!isDarkMode)} 
                    type="button"
                    className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition-colors flex items-center justify-center"
                    title="Toggle Theme"
                  >
                    {isDarkMode ? <Sun size={16} className="text-yellow-400" /> : <Moon size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex items-baseline gap-2 mt-1 relative z-20">
                <span className="text-6xl font-bold tracking-tight text-emerald-400">₹{spentToday}</span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {/* Wallet Balances Section */}
              <div className="bg-slate-800 text-white px-6 py-3 shrink-0 flex flex-col border-t border-slate-700/50 relative z-10">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5"><Wallet size={14}/> My Balances</h3>
                </div>
                {showWalletEdit ? (
                  <form onSubmit={updateWalletBalance} className="flex gap-3 mt-1 mb-2 animate-in slide-in-from-top-1">
                    <div className="flex-1">
                      <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 block">GPay</label>
                      <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">₹</span><input type="number" placeholder={safeGpay} value={editGpay} onChange={e => setEditGpay(e.target.value)} className="w-full bg-slate-700 rounded pl-6 pr-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-blue-500" /></div>
                    </div>
                    <div className="flex-1">
                      <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 block">Cash</label>
                      <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">₹</span><input type="number" placeholder={safeCash} value={editCash} onChange={e => setEditCash(e.target.value)} className="w-full bg-slate-700 rounded pl-6 pr-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-blue-500" /></div>
                    </div>
                    <div className="flex items-end">
                      <button type="submit" className="bg-blue-600 hover:bg-blue-700 rounded px-4 py-1.5 text-sm font-medium h-[30px]">Set</button>
                    </div>
                  </form>
                ) : (
                  <div className="flex gap-4 mt-1">
                    <div className="flex items-center gap-2"><div className="w-6 h-6 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center"><Smartphone size={14}/></div><span className="font-bold text-sm tracking-wide">₹{safeGpay}</span></div>
                    <div className="flex items-center gap-2"><div className="w-6 h-6 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center"><Coins size={14}/></div><span className="font-bold text-sm tracking-wide">₹{safeCash}</span></div>
                  </div>
                )}
              </div>

              {/* Custom Budgets Module */}
              <div className={`p-5 border-b shrink-0 transition-colors duration-300 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
                <div className="flex justify-between items-center mb-3">
                  <h3 className={`font-bold text-sm uppercase flex items-center gap-2 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}><Target size={14}/> Budgets</h3>
                </div>
                
                {showBudgetEdit && (
                  <div className={`flex flex-col gap-2 mb-4 p-3 rounded-xl border animate-in slide-in-from-top-1 ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="flex justify-between items-center mb-1"><span className="text-xs font-bold text-blue-500">Create Limit Layer</span><button type="button" onClick={() => setShowBudgetEdit(false)}><X size={14} className="text-slate-400"/></button></div>
                    <input placeholder="Budget Name (e.g. Food Limit)" value={newBudget.name} onChange={e => setNewBudget({...newBudget, name: e.target.value})} className={`p-2 text-sm border rounded outline-none ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' : 'bg-white border-slate-300 text-slate-800'}`} />
                    <input placeholder="Limit Amount (₹)" type="number" value={newBudget.amount} onChange={e => setNewBudget({...newBudget, amount: e.target.value})} className={`p-2 text-sm border rounded outline-none ${isDarkMode ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' : 'bg-white border-slate-300 text-slate-800'}`} />
                    <button type="button" onClick={addBudget} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-sm transition-colors">Add Custom Budget</button>
                  </div>
                )}

                {budgets.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No active budget tracks configured. Use top slider to add.</p>
                ) : (
                  <div className="space-y-3">
                    {budgets.map(b => {
                      const percent = Math.min((monthlySpend / b.amount) * 100, 100);
                      return (
                        <div key={b.id} className={`p-2.5 rounded-xl border ${isDarkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                          <div className={`flex justify-between text-xs font-bold mb-1 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                            <span>{b.name}</span>
                            <span>₹{monthlySpend} / ₹{b.amount} ({Math.round(percent)}%)</span>
                          </div>
                          <div className={`w-full h-2 rounded-full overflow-hidden ${isDarkMode ? 'bg-slate-700' : 'bg-slate-200'}`}>
                            <div className={`${percent >= 90 ? 'bg-red-500' : percent >= 70 ? 'bg-yellow-500' : 'bg-emerald-500'} h-full transition-all`} style={{ width: `${percent}%` }}></div>
                          </div>
                          {showBudgetEdit && (
                            <button onClick={() => deleteBudget(b.id)} className="text-[10px] text-red-500 font-semibold mt-1 hover:underline flex items-center gap-0.5"><Trash2 size={10}/> Delete Budget</button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ROOMMATE SETTLEMENT STATUS CARD MODULE */}
              <div className={`p-5 border-b shrink-0 transition-colors duration-300 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                <div className="flex justify-between items-center mb-2">
                  <h3 className={`font-bold text-sm uppercase flex items-center gap-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}><Users size={14}/> Roommate Ledger</h3>
                  {roommateLedgerBalance !== 0 && !showSettleOptions && (
                    <button 
                      onClick={() => setShowSettleOptions(true)} 
                      className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1 px-3 rounded-lg transition-all flex items-center gap-1 shadow-md hover:shadow-lg"
                    >
                      <CheckCircle size={12}/> Settle Up
                    </button>
                  )}
                </div>

                {/* DYNAMIC SETTLEMENT TARGET CHOICE WRAPPER PANEL */}
                {showSettleOptions && roommateLedgerBalance !== 0 && (
                  <div className={`p-3 rounded-xl border mb-3 animate-in slide-in-from-top-1 text-center ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                    <p className="text-xs text-slate-400 font-bold mb-2">Select wallet to route this settlement:</p>
                    <div className="flex justify-center gap-2">
                      <button onClick={() => handleConfirmSettlement('GPay')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-colors flex items-center gap-1"><Smartphone size={12}/> GPay Account</button>
                      <button onClick={() => handleConfirmSettlement('Cash')} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-colors flex items-center gap-1"><Coins size={12}/> Physical Cash</button>
                      <button onClick={() => setShowSettleOptions(false)} className="text-slate-400 hover:text-slate-500 font-semibold px-2 py-1.5 text-xs">Cancel</button>
                    </div>
                  </div>
                )}

                {roommateLedgerBalance === 0 ? (
                  <p className="text-xs text-slate-400 italic">Ledger fully balanced. No outstanding dues.</p>
                ) : roommateLedgerBalance > 0 ? (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl flex justify-between items-center">
                    <span className="text-xs font-medium">Your roommate owes you:</span>
                    <span className="text-lg font-black">₹{roommateLedgerBalance}</span>
                  </div>
                ) : (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl flex justify-between items-center">
                    <span className="text-xs font-medium">You owe your roommate:</span>
                    <span className="text-lg font-black">₹{Math.abs(roommateLedgerBalance)}</span>
                  </div>
                )}
              </div>

              {/* Log/Edit Entry Form */}
              <div className={`p-5 shrink-0 transition-colors duration-300 ${isDarkMode ? 'bg-slate-900' : 'bg-white'}`}>
                <div className="flex justify-between items-center mb-4">
                  <h3 className={`font-bold text-lg ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{editingId ? 'Edit Entry' : 'Add New Entry'}</h3>
                  {editingId && <button onClick={cancelEdit} className="text-sm text-red-500 font-semibold hover:text-red-600">Cancel Edit</button>}
                </div>

                <div className={`flex gap-1 mb-4 p-1 rounded-xl border overflow-x-auto snap-x hide-scrollbar ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                  {categoryOptions.map(cat => (
                    <button key={cat.id} type="button" onClick={() => handleCategoryChange(cat.id)} className={`flex-1 py-2 px-2 flex flex-col items-center gap-1 rounded-lg transition-all min-w-[75px] snap-center ${category === cat.id ? (isDarkMode ? 'bg-slate-800 text-blue-400 font-bold shadow-md' : 'bg-white shadow-sm text-blue-600 font-bold') : (isDarkMode ? 'text-slate-400 hover:bg-slate-900 font-medium' : 'text-slate-500 hover:bg-slate-100 font-medium')}`}>
                      {cat.icon} <span className="text-[9px] uppercase tracking-wider">{cat.id}</span>
                    </button>
                  ))}
                </div>

                <div className="flex gap-2 mb-4">
                  {getLocationOptions().map(loc => (
                    <button key={loc} type="button" onClick={() => setLocation(loc)} className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded-xl border-2 transition-all ${location === loc ? (isDarkMode ? 'border-blue-500 bg-blue-950/40 text-blue-400' : 'border-blue-500 bg-blue-50 text-blue-700') : (isDarkMode ? 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700' : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200')}`}>{loc}</button>
                  ))}
                </div>

                <form onSubmit={handleLogExpense} className="space-y-3">
                  {location === 'Homecooked' ? (
                    <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-sm font-medium flex items-center gap-2"><ChefHat size={18} /> Homecooked selected. Cost is ₹0.</div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <input type="text" placeholder={category === 'Travel' ? "Route?" : category === 'Academics' ? "Item?" : category === 'Income' ? "Note?" : category === 'Rent/Bills' ? "Bill Name?" : "What did you eat?"} value={foodItem} onChange={(e) => setFoodItem(e.target.value)} className={`flex-1 border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${isDarkMode ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500 focus:ring-blue-400' : 'bg-slate-50 border-slate-200 text-slate-800 focus:ring-blue-500'}`} />
                        <div className="relative w-28 shrink-0">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-sm">₹</span>
                          <input type="number" placeholder={category === 'Income' ? "Amount" : "Total Price"} value={amount} onChange={(e) => setAmount(e.target.value)} className={`w-full border rounded-xl pl-7 pr-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${isDarkMode ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500 focus:ring-blue-400' : 'bg-slate-50 border-slate-200 text-slate-800 focus:ring-blue-500'}`} />
                        </div>
                      </div>

                      {category !== 'Income' && location !== 'Homecooked' && (
                        <div className="space-y-2">
                          <button type="button" onClick={() => setIsSplit(!isSplit)} className={`w-full flex justify-center items-center gap-2 py-2.5 text-sm font-semibold rounded-xl border-2 transition-all ${isSplit ? (isDarkMode ? 'bg-indigo-950/40 border-indigo-800 text-indigo-400' : 'bg-indigo-50 border-indigo-300 text-indigo-700') : (isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-700' : 'bg-white border-slate-100 text-slate-500 hover:border-slate-200')}`} >
                            <Users size={16} /> {isSplit ? 'Dividing cost 50/50 with Roommate' : 'Split with Roommate?'}
                          </button>
                          
                          {isSplit && (
                            <div className={`flex items-center justify-between p-2 rounded-xl border text-xs animate-in slide-in-from-top-1 ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                              <span className="font-bold text-slate-400 pl-1">Who fronted the money?</span>
                              <div className="flex gap-1">
                                <button type="button" onClick={() => setSplitPaidBy('You')} className={`px-3 py-1.5 font-bold rounded-lg transition-all ${splitPaidBy === 'You' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400'}`}>You Paid</button>
                                <button type="button" onClick={() => setSplitPaidBy('Roommate')} className={`px-3 py-1.5 font-bold rounded-lg transition-all ${splitPaidBy === 'Roommate' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400'}`}>Roommate Paid</button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* HIDDEN PAYMENT WALLET WHEN ROOMMATE PAYS */}
                      {!(isSplit && splitPaidBy === 'Roommate') && (
                        <div className={`flex p-1 rounded-xl animate-in slide-in-from-top-1 ${isDarkMode ? 'bg-slate-950' : 'bg-slate-100'}`}>
                          <button type="button" onClick={() => setPaymentMethod('GPay')} className={`flex-1 flex justify-center items-center gap-2 py-2 text-sm font-semibold rounded-lg transition-all ${paymentMethod === 'GPay' ? (isDarkMode ? 'bg-slate-800 shadow-md text-blue-400' : 'bg-white shadow text-blue-600') : 'text-slate-500 hover:text-slate-400'}`}><Smartphone size={16} /> {category === 'Income' ? 'To GPay' : 'Paid via GPay'}</button>
                          <button type="button" onClick={() => setPaymentMethod('Cash')} className={`flex-1 flex justify-center items-center gap-2 py-2 text-sm font-semibold rounded-lg transition-all ${paymentMethod === 'Cash' ? (isDarkMode ? 'bg-slate-800 shadow-md text-emerald-400' : 'bg-white shadow text-emerald-600') : 'text-slate-500 hover:text-slate-400'}`}><Coins size={16} /> {category === 'Income' ? 'To Cash' : 'Paid in Cash'}</button>
                        </div>
                      )}

                      {!showSnack && !editingId && !['Travel', 'Academics', 'Income', 'Rent/Bills'].includes(category) ? (
                        <button type="button" onClick={() => { setShowSnack(true); }} className="text-blue-600 text-sm font-semibold flex items-center gap-1.5 hover:text-blue-700"><PlusCircle size={16} /> Add a snack or drink?</button>
                      ) : showSnack && !editingId && !['Travel', 'Academics', 'Income', 'Rent/Bills'].includes(category) && (
                        <div className={`flex gap-2 relative p-2 rounded-xl border animate-in slide-in-from-top-1 ${isDarkMode ? 'bg-blue-950/20 border-blue-900' : 'bg-blue-50/50 border-blue-100'}`}>
                          <input type="text" placeholder="Snack" value={snackItem} onChange={(e) => setSnackItem(e.target.value)} className={`flex-1 border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-blue-500 ${isDarkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'}`} />
                          <div className="relative w-24 shrink-0">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-sm">₹</span>
                            <input type="number" placeholder="Price" value={snackAmount} onChange={(e) => setSnackAmount(e.target.value)} className={`w-full border rounded-lg pl-6 pr-2 py-2.5 text-sm outline-none focus:ring-1 focus:ring-blue-500 ${isDarkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'}`} />
                          </div>
                          <button type="button" onClick={() => { setShowSnack(false); setSnackItem(''); setSnackAmount(''); }} className={`absolute -right-2 -top-2 border rounded-full p-1 shadow-sm ${isDarkMode ? 'bg-slate-800 text-slate-400 hover:text-red-400 border-slate-700' : 'bg-white text-slate-400 hover:text-red-500 border-slate-200'}`}><X size={14} /></button>
                        </div>
                      )}
                    </div>
                  )}
                  <button type="submit" disabled={location !== 'Homecooked' && (!foodItem || !amount)} className={`w-full text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50 ${editingId ? 'bg-blue-600 hover:bg-blue-700' : category === 'Income' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-slate-900 hover:bg-slate-800'}`}>
                    {editingId ? 'Update Entry' : category === 'Income' ? 'Add Funds to Wallet' : 'Log Expense'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* =========================================
            BOTTOM NAVIGATION BAR (APP ROUTER)
        ========================================= */}
        <div className={`fixed bottom-0 w-full max-w-md border-t flex justify-around p-3 pb-safe z-50 transition-colors ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <button onClick={() => setCurrentScreen('dashboard')} className="flex flex-col items-center gap-1">
            <Home size={22} className={`transition-colors ${currentScreen === 'dashboard' ? 'text-blue-500' : 'text-slate-400'}`} />
            <span className={`text-[10px] font-semibold ${currentScreen === 'dashboard' ? 'text-blue-500' : 'text-slate-400'}`}>Home</span>
          </button>
          
          <button onClick={() => setCurrentScreen('history')} className="flex flex-col items-center gap-1">
            <List size={22} className={`transition-colors ${currentScreen === 'history' ? 'text-blue-500' : 'text-slate-400'}`} />
            <span className={`text-[10px] font-semibold ${currentScreen === 'history' ? 'text-blue-500' : 'text-slate-400'}`}>History</span>
          </button>

          <button onClick={() => setCurrentScreen('chart')} className="flex flex-col items-center gap-1">
            <BarChart size={22} className={`transition-colors ${currentScreen === 'chart' ? 'text-blue-500' : 'text-slate-400'}`} />
            <span className={`text-[10px] font-semibold ${currentScreen === 'chart' ? 'text-blue-500' : 'text-slate-400'}`}>Chart</span>
          </button>

          <button onClick={() => setCurrentScreen('avg')} className="flex flex-col items-center gap-1">
            <TrendingUp size={22} className={`transition-colors ${currentScreen === 'avg' ? 'text-blue-500' : 'text-slate-400'}`} />
            <span className={`text-[10px] font-semibold ${currentScreen === 'avg' ? 'text-blue-500' : 'text-slate-400'}`}>Avg</span>
          </button>
        </div>

      </div>
      <style dangerouslySetInnerHTML={{__html: `.hide-scrollbar::-webkit-scrollbar { display: none; } .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; } .pb-safe { padding-bottom: calc(1rem + env(safe-area-inset-bottom)); }`}} />
    </div>
  );
}