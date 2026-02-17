
import React, { useState } from 'react';
import { Medicine } from '../types';
import { checkInteractions, getSmartStockAdvice } from '../services/geminiService';

interface Props {
  medicines: Medicine[];
}

const AIHelper: React.FC<Props> = ({ medicines }) => {
  const [selectedMeds, setSelectedMeds] = useState<string[]>([]);
  const [interactionResult, setInteractionResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<string | null>(null);

  const handleCheck = async () => {
    if (selectedMeds.length < 2) {
      alert('الرجاء اختيار دواءين على الأقل للفحص.');
      return;
    }
    setLoading(true);
    const result = await checkInteractions(selectedMeds);
    setInteractionResult(result || "لم يتم العثور على نتيجة.");
    setLoading(false);
  };

  const generateStockAdvice = async () => {
    setLoading(true);
    const lowStock = medicines.filter(m => m.stock < 10).map(m => m.name).join(', ');
    const stockSummary = `أدوية منخفضة المخزون: ${lowStock}`;
    const result = await getSmartStockAdvice(stockSummary);
    setAdvice(result || "لا توجد توصيات حالياً.");
    setLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Interaction Checker */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col h-fit">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-emerald-100 text-emerald-600 p-3 rounded-2xl">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" />
            </svg>
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800">فحص التفاعلات الدوائية</h3>
            <p className="text-sm text-slate-500">اختر الأدوية لفحص تداخلاتها العلمية.</p>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <p className="font-bold text-slate-700">اختر من القائمة:</p>
          <div className="max-h-60 overflow-y-auto border rounded-xl p-4 space-y-2">
            {medicines.map(m => (
              <label key={m.id} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg cursor-pointer">
                <input 
                  type="checkbox" 
                  className="w-5 h-5 accent-emerald-600"
                  onChange={(e) => {
                    if (e.target.checked) setSelectedMeds([...selectedMeds, m.name]);
                    else setSelectedMeds(selectedMeds.filter(n => n !== m.name));
                  }}
                />
                <span className="text-slate-800 font-medium">{m.name}</span>
                <span className="text-xs text-slate-400 mr-auto">{m.category}</span>
              </label>
            ))}
          </div>
        </div>

        <button 
          onClick={handleCheck}
          disabled={loading || selectedMeds.length < 2}
          className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg hover:bg-emerald-700 disabled:bg-slate-300 transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
            <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : 'فحص التفاعلات الآن'}
        </button>

        {interactionResult && (
          <div className="mt-6 p-6 bg-slate-50 border border-slate-200 rounded-2xl animate-fade-in">
             <h4 className="font-bold text-emerald-800 mb-2">تحليل الذكاء الاصطناعي:</h4>
             <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{interactionResult}</p>
          </div>
        )}
      </div>

      {/* Stock Advice */}
      <div className="bg-gradient-to-br from-indigo-900 to-emerald-900 p-8 rounded-3xl shadow-xl text-white h-fit">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-sm">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </div>
          <div>
            <h3 className="text-xl font-bold">توصيات المخزون الذكية</h3>
            <p className="text-emerald-200/70 text-sm">تحليل البيانات لتقليل الهالك وزيادة الربح.</p>
          </div>
        </div>

        <div className="p-6 bg-white/5 rounded-2xl border border-white/10 mb-8 backdrop-blur-md">
           <ul className="space-y-4 text-sm text-emerald-100">
             <li className="flex items-start gap-3">
                <span className="w-5 h-5 bg-emerald-500 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] mt-0.5">✔</span>
                <span>تحليل الأصناف الأكثر ركوداً والمقاربة على الانتهاء.</span>
             </li>
             <li className="flex items-start gap-3">
                <span className="w-5 h-5 bg-emerald-500 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] mt-0.5">✔</span>
                <span>توصيات بمواعيد الطلب المثلى لتوفير السيولة.</span>
             </li>
           </ul>
        </div>

        <button 
          onClick={generateStockAdvice}
          disabled={loading}
          className="w-full py-4 bg-white text-emerald-900 rounded-2xl font-bold shadow-xl hover:bg-emerald-50 transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
             <div className="w-6 h-6 border-4 border-emerald-900 border-t-transparent rounded-full animate-spin"></div>
          ) : 'توليد توصيات الشراء'}
        </button>

        {advice && (
          <div className="mt-8 p-6 bg-white/10 border border-white/20 rounded-2xl animate-fade-in">
             <h4 className="font-bold text-white mb-3 flex items-center gap-2">
               <span className="animate-pulse w-2 h-2 bg-yellow-400 rounded-full"></span>
               نصيحة Gemini للمخزون:
             </h4>
             <div className="text-emerald-50 leading-loose text-sm whitespace-pre-wrap">
               {advice}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIHelper;
