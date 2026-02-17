
import React, { useMemo, useState } from 'react';
import { Sale, Expense } from '../types';

interface Props {
  sales: Sale[];
  expenses: Expense[];
}

const SalesHistory: React.FC<Props> = ({ sales, expenses }) => {
  const [filterType, setFilterType] = useState<'day' | 'month'>('day');

  const stats = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const monthStr = now.toISOString().slice(0, 7);

    const periodSales = sales.filter(s => filterType === 'day' ? s.timestamp.startsWith(todayStr) : s.timestamp.startsWith(monthStr));
    const periodExpenses = expenses.filter(e => filterType === 'day' ? e.date.startsWith(todayStr) : e.date.startsWith(monthStr));

    const revenue = periodSales.reduce((acc, curr) => acc + curr.totalAmount, 0);
    const totalDiscounts = periodSales.reduce((acc, curr) => acc + (curr.discount || 0), 0);
    const cost = periodSales.reduce((acc, curr) => acc + curr.totalCost, 0);
    const expenseTotal = periodExpenses.reduce((acc, curr) => acc + curr.amount, 0);
    
    // Profit = (Revenue) - Cost - Expenses
    // Note: totalAmount is already after discount in the sale object
    const grossProfit = revenue - cost;
    const netProfit = grossProfit - expenseTotal;

    return { revenue, totalDiscounts, cost, expenseTotal, grossProfit, netProfit, count: periodSales.length };
  }, [sales, expenses, filterType]);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex gap-4 p-1 bg-slate-100 rounded-2xl w-fit">
        <button onClick={() => setFilterType('day')} className={`px-8 py-3 rounded-xl font-bold transition ${filterType === 'day' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500'}`}>أرباح اليوم</button>
        <button onClick={() => setFilterType('month')} className={`px-8 py-3 rounded-xl font-bold transition ${filterType === 'month' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500'}`}>أرباح الشهر</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="إجمالي المبيعات" value={`${stats.revenue.toFixed(2)} ج.م`} color="bg-blue-500" />
        <StatCard title="إجمالي الخصومات" value={`${stats.totalDiscounts.toFixed(2)} ج.م`} color="bg-rose-400" />
        <StatCard title="إجمالي المصروفات" value={`${stats.expenseTotal.toFixed(2)} ج.م`} color="bg-rose-600" />
        <StatCard title="الربح الإجمالي" value={`${stats.grossProfit.toFixed(2)} ج.م`} color="bg-amber-500" />
        <StatCard title="صافي الربح" value={`${stats.netProfit.toFixed(2)} ج.م`} color="bg-emerald-600" />
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b flex justify-between items-center">
          <h3 className="font-black text-slate-800">سجل الفواتير لهذه الفترة ({stats.count} فاتورة)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-4 font-bold text-xs text-slate-500 uppercase tracking-wider">رقم الفاتورة</th>
                <th className="px-6 py-4 font-bold text-xs text-slate-500 uppercase tracking-wider">العميل</th>
                <th className="px-6 py-4 font-bold text-xs text-slate-500 uppercase tracking-wider">التوقيت</th>
                <th className="px-6 py-4 font-bold text-xs text-slate-500 uppercase tracking-wider text-center">الخصم</th>
                <th className="px-6 py-4 font-bold text-xs text-slate-500 uppercase tracking-wider">المبلغ النهائي</th>
                <th className="px-6 py-4 font-bold text-xs text-slate-500 uppercase tracking-wider text-left">الربح</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sales.filter(s => filterType === 'day' ? s.timestamp.startsWith(new Date().toISOString().split('T')[0]) : s.timestamp.startsWith(new Date().toISOString().slice(0, 7))).reverse().map(sale => (
                <tr key={sale.id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 font-mono text-xs text-slate-400">{sale.id}</td>
                  <td className="px-6 py-4 font-bold text-slate-700 text-sm">{sale.clientName || 'نقدي'}</td>
                  <td className="px-6 py-4 text-xs text-slate-500">{new Date(sale.timestamp).toLocaleTimeString('ar-EG')}</td>
                  <td className="px-6 py-4 text-center font-bold text-rose-500">{(sale.discount || 0).toFixed(2)}</td>
                  <td className="px-6 py-4 font-bold text-emerald-600">{sale.totalAmount.toFixed(2)} ج.م</td>
                  <td className="px-6 py-4 font-bold text-blue-600 text-left">{(sale.totalAmount - sale.totalCost).toFixed(2)} ج.م</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, color }: { title: string, value: string, color: string }) => (
  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
    <p className="text-slate-400 text-[10px] font-bold mb-1 uppercase tracking-tighter">{title}</p>
    <p className={`text-lg font-black ${color.replace('bg-', 'text-')}`}>{value}</p>
  </div>
);

export default SalesHistory;
