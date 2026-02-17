
import React from 'react';
import { Supplier } from '../types';

interface Props {
  suppliers: Supplier[];
  setSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>;
}

const Suppliers: React.FC<Props> = ({ suppliers }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {suppliers.map(sup => (
        <div key={sup.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-2xl font-bold mb-4 shadow-inner">
            {sup.name[0]}
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-1">{sup.name}</h3>
          <p className="text-slate-500 mb-4">{sup.contact}</p>
          
          <div className="w-full space-y-2 text-sm">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
               <span className="text-slate-400">الهاتف:</span>
               <span className="font-bold text-slate-800" dir="ltr">{sup.phone}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
               <span className="text-slate-400">الإيميل:</span>
               <span className="font-bold text-slate-800 text-xs">{sup.email}</span>
            </div>
          </div>

          <div className="mt-6 flex gap-3 w-full">
            <button className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-lg font-bold hover:bg-slate-200 transition">تعديل</button>
            <button className="flex-1 py-2 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 transition">اتصال</button>
          </div>
        </div>
      ))}
      
      <button className="border-2 border-dashed border-slate-200 p-6 rounded-2xl flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 hover:border-emerald-300 hover:text-emerald-500 transition group h-full min-h-[300px]">
        <div className="w-16 h-16 rounded-full border-2 border-dashed border-current flex items-center justify-center mb-4 group-hover:scale-110 transition">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </div>
        <p className="font-bold">إضافة مورد جديد</p>
      </button>
    </div>
  );
};

export default Suppliers;
