
import React, { useState } from 'react';
import { Expense } from '../types';

interface Props {
  expenses: Expense[];
  setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
  onLog: (action: string, details: string) => void;
}

const Expenses: React.FC<Props> = ({ expenses, setExpenses, onLog }) => {
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc || !amount) return;
    const newExp: Expense = {
      id: Math.random().toString(36).substr(2, 9),
      description: desc,
      amount: Number(amount),
      date
    };
    setExpenses(prev => [...prev, newExp]);
    onLog('إضافة مصروف', `تم إضافة مصروف: ${desc} بقيمة ${amount} ج.م`);
    setDesc('');
    setAmount('');
  };

  const removeExp = (id: string, name: string) => {
    if (confirm(`هل أنت متأكد من حذف المصروف: ${name}؟`)) {
      setExpenses(prev => prev.filter(e => e.id !== id));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
      <div className="lg:col-span-1">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 sticky top-8">
           <h3 className="text-xl font-black text-slate-800 mb-6">تسجيل مصروف جديد</h3>
           <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-1">
                 <label className="text-xs font-bold text-slate-500">وصف المصروف *</label>
                 <input required type="text" placeholder="مثلاً: فاتورة الكهرباء، إيجار..." className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none" value={desc} onChange={e => setDesc(e.target.value)} />
              </div>
              <div className="space-y-1">
                 <label className="text-xs font-bold text-slate-500">القيمة (ج.م) *</label>
                 <input required type="number" placeholder="0.00" className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none" value={amount} onChange={e => setAmount(e.target.value)} />
              </div>
              <div className="space-y-1">
                 <label className="text-xs font-bold text-slate-500">التاريخ</label>
                 <input required type="date" className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none" value={date} onChange={e => setDate(e.target.value)} />
              </div>
              <button type="submit" className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition active:scale-95">إضافة المصروف</button>
           </form>
        </div>
      </div>

      <div className="lg:col-span-2">
         <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b bg-slate-50/50">
               <h3 className="font-black text-slate-800">قائمة المصروفات الأخيرة</h3>
            </div>
            <div className="overflow-x-auto">
               <table className="w-full text-right">
                  <thead className="bg-slate-50 border-b">
                    <tr>
                      <th className="px-6 py-4 font-bold text-xs text-slate-500">التاريخ</th>
                      <th className="px-6 py-4 font-bold text-xs text-slate-500">الوصف</th>
                      <th className="px-6 py-4 font-bold text-xs text-slate-500">القيمة</th>
                      <th className="px-6 py-4 font-bold text-xs text-slate-500 text-left">الإجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {expenses.slice().reverse().map(exp => (
                      <tr key={exp.id} className="hover:bg-slate-50 transition">
                         <td className="px-6 py-4 text-xs text-slate-500">{exp.date}</td>
                         <td className="px-6 py-4 font-bold text-slate-700 text-sm">{exp.description}</td>
                         <td className="px-6 py-4 font-bold text-rose-600">{exp.amount} ج.م</td>
                         <td className="px-6 py-4 text-left">
                            <button onClick={() => removeExp(exp.id, exp.description)} className="text-rose-400 hover:text-rose-600 p-2">
                               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>
                            </button>
                         </td>
                      </tr>
                    ))}
                  </tbody>
               </table>
               {expenses.length === 0 && <div className="p-12 text-center text-slate-400">لا يوجد مصروفات مسجلة</div>}
            </div>
         </div>
      </div>
    </div>
  );
};

export default Expenses;
