
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { View, Medicine, Sale, Supplier, DashboardStats, User, SystemLog, Client, Expense } from './types';
import { Icons, MOCK_MEDICINES, MOCK_SUPPLIERS, MOCK_USERS, PHARMACY_NAME } from './constants';
import Dashboard from './components/Dashboard';
import POS from './components/POS';
import Inventory from './components/Inventory';
import Suppliers from './components/Suppliers';
import AIHelper from './components/AIHelper';
import SystemManagement from './components/SystemManagement';
import Clients from './components/Clients';
import SalesHistory from './components/SalesHistory';
import Expenses from './components/Expenses';
import Login from './components/Login';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  
  const safeParse = (key: string, defaultValue: any) => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : defaultValue;
    } catch (e) { return defaultValue; }
  };

  const [medicines, setMedicines] = useState<Medicine[]>(() => safeParse('pharma_medicines', MOCK_MEDICINES));
  const [sales, setSales] = useState<Sale[]>(() => safeParse('pharma_sales', []));
  const [expenses, setExpenses] = useState<Expense[]>(() => safeParse('pharma_expenses', []));
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => safeParse('pharma_suppliers', MOCK_SUPPLIERS));
  const [users, setUsers] = useState<User[]>(() => safeParse('pharma_users', MOCK_USERS));
  const [logs, setLogs] = useState<SystemLog[]>(() => safeParse('pharma_logs', []));
  const [clients, setClients] = useState<Client[]>(() => safeParse('pharma_clients', []));

  // تحسين منطق التثبيت
  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setDeferredPrompt(null);
    } else {
      alert("💡 لجعل البرنامج يظهر على سطح المكتب:\n\n1. من متصفح كروم، اضغط على النقاط الثلاث (⋮).\n2. اختر 'Save and Share' ثم 'Install page as app'.\n3. أو اختر 'Create Shortcut' وعلم على 'Open as window'.\n\nستظهر أيقونة الصيدلية فوراً على سطح مكتبك!");
    }
  };

  useEffect(() => {
    localStorage.setItem('pharma_medicines', JSON.stringify(medicines));
    localStorage.setItem('pharma_sales', JSON.stringify(sales));
    localStorage.setItem('pharma_expenses', JSON.stringify(expenses));
    localStorage.setItem('pharma_suppliers', JSON.stringify(suppliers));
    localStorage.setItem('pharma_users', JSON.stringify(users));
    localStorage.setItem('pharma_logs', JSON.stringify(logs));
    localStorage.setItem('pharma_clients', JSON.stringify(clients));
  }, [medicines, sales, expenses, suppliers, users, logs, clients]);

  const addLog = useCallback((action: string, details: string) => {
    if (!currentUser) return;
    const newLog: SystemLog = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      user: currentUser.username,
      action,
      details
    };
    setLogs(prev => [newLog, ...(prev || [])].slice(0, 1000));
  }, [currentUser]);

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
  };

  const stats: DashboardStats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todaySales = sales.filter(s => s.timestamp.startsWith(today)).reduce((acc, curr) => acc + curr.totalAmount, 0);
    const lowStockItems = medicines.filter(m => m.stock < 10).length;
    const now = new Date();
    const threeMonths = new Date();
    threeMonths.setMonth(now.getMonth() + 3);
    const expiringSoon = medicines.filter(m => {
      const exp = new Date(m.expiryDate);
      return exp <= threeMonths && exp >= now;
    }).length;
    return { todaySales, totalMedicines: medicines.length, lowStockItems, expiringSoon };
  }, [sales, medicines]);

  const handleSaleComplete = (newSale: Sale, clientData?: Client) => {
    setSales(prev => [...prev, newSale]);
    if (clientData) {
      setClients(prev => {
        if (prev.find(c => c.phone === clientData.phone)) return prev;
        return [...prev, clientData];
      });
    }
    setMedicines(prev => prev.map(m => {
      const soldItem = newSale.items.find(si => si.medicineId === m.id);
      return soldItem ? { ...m, stock: Math.max(0, m.stock - soldItem.quantity) } : m;
    }));
  };

  if (!isLoggedIn) return <Login onLogin={(u) => { setCurrentUser(u); setIsLoggedIn(true); }} users={users} />;

  return (
    <div className="flex min-h-screen bg-slate-50 font-['Cairo']">
      <aside className="w-64 bg-emerald-950 text-white flex-shrink-0 flex flex-col fixed h-full z-10 shadow-2xl">
        <div className="p-6 border-b border-emerald-900/50 flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg"><Icons.Dashboard /></div>
          <h2 className="font-black text-lg">{PHARMACY_NAME}</h2>
        </div>
        
        <nav className="flex-1 mt-4 px-3 space-y-1 overflow-y-auto">
          <NavItem active={currentView === View.DASHBOARD} onClick={() => setCurrentView(View.DASHBOARD)} icon={<Icons.Dashboard />} label="الرئيسية" />
          <NavItem active={currentView === View.POS} onClick={() => setCurrentView(View.POS)} icon={<Icons.POS />} label="الكاشير" />
          <NavItem active={currentView === View.INVENTORY} onClick={() => setCurrentView(View.INVENTORY)} icon={<Icons.Inventory />} label="المخزن" />
          <NavItem active={currentView === View.CLIENTS} onClick={() => setCurrentView(View.CLIENTS)} icon={<Icons.Clients />} label="العملاء" />
          <NavItem active={currentView === View.SALES} onClick={() => setCurrentView(View.SALES)} icon={<Icons.Sales />} label="المبيعات" />
          <NavItem active={currentView === View.EXPENSES} onClick={() => setCurrentView(View.EXPENSES)} icon={<Icons.Expenses />} label="المصروفات" />
          <NavItem active={currentView === View.AI_ASSISTANT} onClick={() => setCurrentView(View.AI_ASSISTANT)} icon={<Icons.AI />} label="المساعد الذكي" color="text-yellow-400" />
          <NavItem active={currentView === View.SYSTEM} onClick={() => setCurrentView(View.SYSTEM)} icon={<Icons.System />} label="النظام" />
        </nav>

        <div className="p-4 border-t border-emerald-900/50 space-y-2">
          <button onClick={handleInstallApp} className="w-full flex items-center gap-3 p-3 bg-emerald-500 text-emerald-950 rounded-xl font-black text-xs hover:bg-emerald-400 transition shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
            تثبيت على سطح المكتب
          </button>
          <button onClick={handleLogout} className="w-full p-3 text-emerald-400 hover:bg-emerald-900/50 rounded-xl text-xs font-bold text-center">خروج</button>
        </div>
      </aside>

      <main className="mr-64 flex-1 p-8">
        <header className="mb-8 flex justify-between items-center bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100">
          <div className="flex items-center gap-4">
             <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl font-bold">
                {currentView}
             </div>
             <div>
                <h1 className="text-xl font-black text-slate-800 uppercase">{currentView}</h1>
                <p className="text-slate-400 text-[10px] font-bold">{new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
             </div>
          </div>
          <div className="flex items-center gap-3">
             <div className="text-right">
                <p className="text-sm font-black text-slate-800">{currentUser?.username}</p>
                <p className="text-[9px] text-emerald-600 font-bold uppercase">{currentUser?.role}</p>
             </div>
             <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black">{currentUser?.username[0]}</div>
          </div>
        </header>

        <section className="animate-fade-in pb-12">
          {currentView === View.DASHBOARD && <Dashboard stats={stats} sales={sales} />}
          {currentView === View.POS && <POS medicines={medicines} onSaleComplete={handleSaleComplete} clients={clients} currentUser={currentUser!} />}
          {currentView === View.INVENTORY && <Inventory medicines={medicines} setMedicines={setMedicines} onLog={addLog} />}
          {currentView === View.CLIENTS && <Clients clients={clients} setClients={setClients} onLog={addLog} />}
          {currentView === View.SALES && <SalesHistory sales={sales} expenses={expenses} />}
          {currentView === View.EXPENSES && <Expenses expenses={expenses} setExpenses={setExpenses} onLog={addLog} />}
          {currentView === View.SUPPLIERS && <Suppliers suppliers={suppliers} setSuppliers={setSuppliers} />}
          {currentView === View.AI_ASSISTANT && <AIHelper medicines={medicines} />}
          {currentView === View.SYSTEM && <SystemManagement users={users} setUsers={setUsers} logs={logs} currentUser={currentUser!} />}
        </section>
      </main>
    </div>
  );
};

const NavItem = ({ active, onClick, icon, label, color }: any) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 ${active ? 'bg-emerald-600 text-white shadow-xl translate-x-1 font-black' : 'text-emerald-100 hover:bg-emerald-900/30 font-bold'}`}>
    <span className={color || ""}>{icon}</span>
    <span className="text-sm">{label}</span>
  </button>
);

export default App;
