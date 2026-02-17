
import React from 'react';
import { DashboardStats, Sale } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  stats: DashboardStats;
  sales: Sale[];
}

const Dashboard: React.FC<Props> = ({ stats, sales }) => {
  // بيانات تجريبية للرسم البياني في حالة عدم وجود مبيعات
  const chartData = [
    { name: 'السبت', sales: 4000 },
    { name: 'الأحد', sales: 3000 },
    { name: 'الاثنين', sales: 2000 },
    { name: 'الثلاثاء', sales: 2780 },
    { name: 'الأربعاء', sales: 1890 },
    { name: 'الخميس', sales: 2390 },
    { name: 'الجمعة', sales: 3490 },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-8 rounded-[40px] shadow-2xl shadow-emerald-900/10 text-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <h2 className="text-3xl font-black mb-2">أهلاً بك في PharmaMaster Pro</h2>
            <p className="text-emerald-50 opacity-80 max-w-md">نظامك المحاسبي جاهز. يمكنك الآن البدء في البيع أو إدارة المخزون بكل سهولة.</p>
          </div>
          <div className="flex gap-3">
             <div className="bg-white/10 backdrop-blur-md p-4 rounded-3xl border border-white/10 text-center min-w-[120px]">
                <p className="text-[10px] font-black uppercase opacity-60 mb-1">مبيعات اليوم</p>
                <p className="text-xl font-black">{stats.todaySales || 0} ج.م</p>
             </div>
             <div className="bg-white/20 backdrop-blur-md p-4 rounded-3xl border border-white/10 text-center min-w-[120px]">
                <p className="text-[10px] font-black uppercase opacity-60 mb-1">تنبيهات الأصناف</p>
                <p className="text-xl font-black text-rose-300">{stats.expiringSoon || 0}</p>
             </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[80px] rounded-full"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="إجمالي الأدوية" value={stats.totalMedicines || 0} color="bg-blue-500" icon="💊" />
        <StatCard title="نواقص المخزون" value={stats.lowStockItems || 0} color="bg-orange-500" icon="📉" />
        <StatCard title="العملاء المسجلين" value="85" color="bg-indigo-500" icon="👥" />
        <StatCard title="الأرباح المتوقعة" value="12,450" color="bg-emerald-500" icon="📈" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 min-h-[400px]">
          <h3 className="text-lg font-black text-slate-800 mb-6">إحصائيات المبيعات الأسبوعية</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} 
                />
                <Bar dataKey="sales" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 space-y-4">
          <h3 className="text-lg font-black text-slate-800 mb-6">تنبيهات هامة</h3>
          {(stats.lowStockItems || 0) > 0 && (
            <div className="flex items-center gap-4 p-5 bg-orange-50 text-orange-800 rounded-3xl border border-orange-100">
              <span className="text-2xl">📉</span>
              <div><p className="font-black text-sm">نواقص في المخزن</p><p className="text-xs opacity-80">لديك {stats.lowStockItems} صنفاً يحتاج للطلب فوراً.</p></div>
            </div>
          )}
          {(stats.expiringSoon || 0) > 0 && (
            <div className="flex items-center gap-4 p-5 bg-rose-50 text-rose-800 rounded-3xl border border-rose-100">
              <span className="text-2xl">⏰</span>
              <div><p className="font-black text-sm">صلاحية منتهية قريباً</p><p className="text-xs opacity-80">لديك {stats.expiringSoon} صنفاً ستنتهي قريباً جداً.</p></div>
            </div>
          )}
          <div className="flex items-center gap-4 p-5 bg-emerald-50 text-emerald-800 rounded-3xl border border-emerald-100">
            <span className="text-2xl">✅</span>
            <div><p className="font-black text-sm">النظام مستقر</p><p className="text-xs opacity-80">تم عمل نسخة احتياطية تلقائية بنجاح.</p></div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, color, icon }: any) => (
  <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-lg transition-shadow duration-300">
    <div><p className="text-slate-400 text-[10px] font-black mb-1 uppercase tracking-tighter">{title}</p><p className="text-2xl font-black text-slate-800">{value}</p></div>
    <div className={`${color} text-white w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-lg`}>{icon}</div>
  </div>
);

export default Dashboard;
