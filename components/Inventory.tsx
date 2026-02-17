
import React, { useState, useMemo } from 'react';
import { Medicine } from '../types';

interface Props {
  medicines: Medicine[];
  setMedicines: React.Dispatch<React.SetStateAction<Medicine[]>>;
  onLog: (action: string, details: string) => void;
}

const Inventory: React.FC<Props> = ({ medicines, setMedicines, onLog }) => {
  const [filter, setFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // New Medicine Form State
  const [newMed, setNewMed] = useState<Partial<Medicine>>({
    name: '',
    genericName: '',
    category: 'مسكنات',
    price: 0,
    // Fix: Added costPrice to initial state
    costPrice: 0,
    stock: 0,
    expiryDate: '',
    barcode: ''
  });

  const filtered = useMemo(() => {
    const term = filter.toLowerCase();
    return medicines.filter(m => 
      m.name.toLowerCase().includes(term) || 
      m.genericName.toLowerCase().includes(term) || 
      m.category.toLowerCase().includes(term) ||
      m.barcode.includes(term)
    );
  }, [filter, medicines]);

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMed.name || !newMed.price) return;

    // Fix: Added costPrice property to the med object to satisfy Medicine interface
    const med: Medicine = {
      id: Math.random().toString(36).substr(2, 9),
      name: newMed.name || '',
      genericName: newMed.genericName || '',
      category: newMed.category || '',
      price: Number(newMed.price) || 0,
      costPrice: Number(newMed.costPrice) || 0,
      stock: Number(newMed.stock) || 0,
      expiryDate: newMed.expiryDate || '',
      supplierId: 's1',
      barcode: newMed.barcode || Date.now().toString()
    };

    setMedicines(prev => [...prev, med]);
    onLog('إضافة دواء', `تم إضافة ${med.name} إلى المخزن`);
    setIsModalOpen(false);
    setNewMed({
      name: '',
      genericName: '',
      category: 'مسكنات',
      price: 0,
      // Fix: Reset costPrice as well
      costPrice: 0,
      stock: 0,
      expiryDate: '',
      barcode: ''
    });
  };

  const deleteMedicine = (id: string, name: string) => {
    if (confirm(`هل أنت متأكد من حذف ${name}؟`)) {
      setMedicines(prev => prev.filter(m => m.id !== id));
      onLog('حذف دواء', `تم حذف ${name} من النظام`);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden relative">
      <div className="p-6 border-b flex flex-wrap gap-4 justify-between items-center bg-slate-50/50">
        <div className="relative w-full md:w-80">
           <input 
            type="text" 
            placeholder="ابحث بالاسم، المادة الفعالة، الباركود..." 
            className="w-full pl-4 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm transition shadow-sm"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
           />
           <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
           </div>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-emerald-700 transition flex items-center gap-2 shadow-lg shadow-emerald-100 active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          <span>إضافة دواء جديد</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-6 py-4 font-bold text-slate-600 text-xs">الدواء والباركود</th>
              <th className="px-6 py-4 font-bold text-slate-600 text-xs">المادة الفعالة</th>
              <th className="px-6 py-4 font-bold text-slate-600 text-xs text-center">التصنيف</th>
              <th className="px-6 py-4 font-bold text-slate-600 text-xs">السعر</th>
              <th className="px-6 py-4 font-bold text-slate-600 text-xs text-center">المخزون</th>
              <th className="px-6 py-4 font-bold text-slate-600 text-xs">الصلاحية</th>
              <th className="px-6 py-4 font-bold text-slate-600 text-xs">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map(med => (
              <tr key={med.id} className="hover:bg-slate-50/80 transition-colors group">
                <td className="px-6 py-4">
                  <div className="font-bold text-slate-800 text-sm">{med.name}</div>
                  <div className="text-[10px] text-slate-400 font-mono tracking-tighter">{med.barcode}</div>
                </td>
                <td className="px-6 py-4 text-xs text-emerald-600 font-medium">{med.genericName}</td>
                <td className="px-6 py-4 text-center">
                  <span className="px-2 py-1 bg-slate-100 text-slate-500 rounded-md text-[10px] font-bold">
                    {med.category}
                  </span>
                </td>
                <td className="px-6 py-4 font-bold text-slate-700 text-sm">{med.price} ج.م</td>
                <td className="px-6 py-4 text-center">
                  <span className={`px-2 py-1 rounded-md text-[10px] font-bold inline-block min-w-[30px] ${
                    med.stock < 5 ? 'bg-rose-100 text-rose-600' : 
                    med.stock < 15 ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'
                  }`}>
                    {med.stock}
                  </span>
                </td>
                <td className="px-6 py-4 text-xs text-slate-500">
                  {new Date(med.expiryDate).toLocaleDateString('ar-EG')}
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg" title="تعديل">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => deleteMedicine(med.id, med.name)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg" 
                      title="حذف"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="p-12 text-center text-slate-400">لا توجد نتائج مطابقة لبحثك</div>
        )}
      </div>

      {/* Add Medicine Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b bg-slate-50 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">إضافة صنف جديد</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleAddMedicine} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">اسم الدواء التجاري *</label>
                  <input required type="text" className="w-full px-3 py-2 bg-slate-50 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" value={newMed.name} onChange={e => setNewMed({...newMed, name: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">المادة الفعالة</label>
                  <input type="text" className="w-full px-3 py-2 bg-slate-50 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" value={newMed.genericName} onChange={e => setNewMed({...newMed, genericName: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">التصنيف</label>
                  <select className="w-full px-3 py-2 bg-slate-50 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" value={newMed.category} onChange={e => setNewMed({...newMed, category: e.target.value})}>
                    <option>مسكنات</option>
                    <option>مضادات حيوية</option>
                    <option>برد وإنفلونزا</option>
                    <option>معدة وجهاز هضمي</option>
                    <option>فيتامينات</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">الباركود</label>
                  <input type="text" placeholder="أو اتركه للتوليد التلقائي" className="w-full px-3 py-2 bg-slate-50 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" value={newMed.barcode} onChange={e => setNewMed({...newMed, barcode: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">السعر البيع *</label>
                  <input required type="number" step="0.01" className="w-full px-3 py-2 bg-slate-50 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" value={newMed.price || ''} onChange={e => setNewMed({...newMed, price: Number(e.target.value)})} />
                </div>
                {/* Fix: Added costPrice input field */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">سعر التكلفة *</label>
                  <input required type="number" step="0.01" className="w-full px-3 py-2 bg-slate-50 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" value={newMed.costPrice || ''} onChange={e => setNewMed({...newMed, costPrice: Number(e.target.value)})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">الكمية الافتتاحية</label>
                  <input type="number" className="w-full px-3 py-2 bg-slate-50 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" value={newMed.stock || ''} onChange={e => setNewMed({...newMed, stock: Number(e.target.value)})} />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-bold text-slate-600">تاريخ انتهاء الصلاحية</label>
                  <input required type="date" className="w-full px-3 py-2 bg-slate-50 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" value={newMed.expiryDate} onChange={e => setNewMed({...newMed, expiryDate: e.target.value})} />
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                 <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg hover:bg-emerald-700 transition active:scale-95">حفظ الدواء</button>
                 <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
