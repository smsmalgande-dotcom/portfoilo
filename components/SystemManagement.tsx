
import React, { useState, useRef, useEffect } from 'react';
import { User, SystemLog } from '../types';

interface Props {
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  logs: SystemLog[];
  currentUser: User;
}

const SystemManagement: React.FC<Props> = ({ users, setUsers, logs, currentUser }) => {
  const [activeTab, setActiveTab] = useState<'users' | 'logs' | 'backup' | 'desktop'>('users');
  const [newUsername, setNewUsername] = useState('');
  const [newRole, setNewRole] = useState<'admin' | 'pharmacist'>('pharmacist');
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  
  // تأمين المرجع بقيمة مبدئية محددة
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = currentUser.role === 'admin';

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) {
      alert('💡 البرنامج مثبت بالفعل أو أن متصفحك يحتاج لتثبيت يدوي:\nاضغط على النقاط الثلاث (⋮) ثم اختر "Install" أو "Save and Share".');
      return;
    }
    try {
      installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') setInstallPrompt(null);
    } catch (err) {
      console.error("Installation failed", err);
    }
  };

  const exportData = () => {
    try {
      const backupData = {
        medicines: localStorage.getItem('pharma_medicines'),
        sales: localStorage.getItem('pharma_sales'),
        expenses: localStorage.getItem('pharma_expenses'),
        suppliers: localStorage.getItem('pharma_suppliers'),
        users: localStorage.getItem('pharma_users'),
        logs: localStorage.getItem('pharma_logs'),
        clients: localStorage.getItem('pharma_clients'),
        exportDate: new Date().toISOString()
      };
      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Pharma_Backup_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert("حدث خطأ أثناء تصدير البيانات");
    }
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (confirm('⚠️ سيتم استبدال كل البيانات الحالية بالنسخة الاحتياطية. هل تريد المتابعة؟')) {
          Object.keys(data).forEach(key => {
            if (key !== 'exportDate') {
              const storageKey = key.startsWith('pharma_') ? key : `pharma_${key}`;
              localStorage.setItem(storageKey, data[key]);
            }
          });
          window.location.reload();
        }
      } catch (err) { alert('عذراً، الملف الذي اخترته غير صالح أو معطوب.'); }
    };
    reader.readAsText(file);
  };

  const addUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !newUsername) return;
    setUsers(prev => [...prev, { id: Date.now().toString(), username: newUsername, role: newRole }]);
    setNewUsername('');
  };

  // وظيفة لفتح اختيار الملف بأمان
  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    } else {
      console.warn("Reference to file input is not ready.");
    }
  };

  return (
    <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden min-h-[600px] flex flex-col">
      <div className="p-5 border-b bg-slate-50/50 flex gap-4 overflow-x-auto scrollbar-hide">
        <TabButton active={activeTab === 'users'} onClick={() => setActiveTab('users')} label="المستخدمين" />
        <TabButton active={activeTab === 'logs'} onClick={() => setActiveTab('logs')} label="سجلات النشاط" />
        <TabButton active={activeTab === 'backup'} onClick={() => setActiveTab('backup')} label="النسخ الاحتياطي" />
        <TabButton active={activeTab === 'desktop'} onClick={() => setActiveTab('desktop')} label="تثبيت النظام" />
      </div>

      <div className="flex-1 p-8">
        {activeTab === 'users' && (
          <div className="space-y-6 animate-fade-in">
             {isAdmin && (
               <form onSubmit={addUser} className="flex flex-wrap gap-4 items-end bg-slate-50 p-6 rounded-3xl border border-slate-100">
                  <div className="flex-1 min-w-[200px]">
                    <label className="text-xs font-bold text-slate-500 block mb-2 mr-1">اسم المستخدم الجديد</label>
                    <input type="text" className="w-full px-4 py-3 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 bg-white transition" value={newUsername} onChange={e => setNewUsername(e.target.value)} required />
                  </div>
                  <div className="w-40">
                    <label className="text-xs font-bold text-slate-500 block mb-2 mr-1">الصلاحية</label>
                    <select className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white outline-none" value={newRole} onChange={e => setNewRole(e.target.value as any)}>
                      <option value="pharmacist">صيدلي</option>
                      <option value="admin">مدير</option>
                    </select>
                  </div>
                  <button type="submit" className="bg-emerald-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-emerald-700 transition shadow-lg shadow-emerald-100">إضافة مستخدم</button>
               </form>
             )}
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {users.map(u => (
                  <div key={u.id} className="p-5 border border-slate-100 rounded-3xl flex justify-between items-center bg-white shadow-sm hover:shadow-md transition">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">{u.username[0]}</div>
                      <div><p className="font-bold text-slate-800">{u.username}</p><p className="text-[10px] text-emerald-600 font-bold uppercase">{u.role}</p></div>
                    </div>
                    {isAdmin && u.username !== currentUser.username && (
                      <button onClick={() => setUsers(prev => prev.filter(x => x.id !== u.id))} className="text-rose-400 hover:text-rose-600 p-2 rounded-xl hover:bg-rose-50 transition">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>
                      </button>
                    )}
                  </div>
                ))}
             </div>
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="overflow-hidden border border-slate-100 rounded-3xl bg-white shadow-sm">
             <div className="max-h-[500px] overflow-y-auto">
               <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 sticky top-0 z-10">
                    <tr><th className="p-4 font-bold text-slate-500">التوقيت</th><th className="p-4 font-bold text-slate-500">المستخدم</th><th className="p-4 font-bold text-slate-500">الإجراء</th><th className="p-4 font-bold text-slate-500">التفاصيل</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {logs.map(log => (
                      <tr key={log.id} className="hover:bg-slate-50/50 transition">
                        <td className="p-4 text-slate-400 font-mono">{new Date(log.timestamp).toLocaleTimeString('ar-EG')}</td>
                        <td className="p-4 font-bold text-slate-700">{log.user}</td>
                        <td className="p-4"><span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-[9px] font-bold">{log.action}</span></td>
                        <td className="p-4 text-slate-500">{log.details}</td>
                      </tr>
                    ))}
                    {logs.length === 0 && <tr><td colSpan={4} className="p-20 text-center text-slate-300 font-bold">لا توجد سجلات حالياً</td></tr>}
                  </tbody>
               </table>
             </div>
          </div>
        )}

        {activeTab === 'backup' && (
          <div className="space-y-6 animate-fade-in max-w-2xl">
             <div className="p-8 bg-emerald-50 rounded-[2.5rem] border border-emerald-100 flex justify-between items-center shadow-sm">
                <div>
                   <h4 className="font-black text-emerald-900 text-lg mb-1">حفظ نسخة من البيانات</h4>
                   <p className="text-xs text-emerald-700 opacity-80">سيتم تحميل ملف يحتوي على كافة الأصناف والمبيعات.</p>
                </div>
                <button onClick={exportData} className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition active:scale-95">تحميل Backup</button>
             </div>
             <div className="p-8 bg-blue-50 rounded-[2.5rem] border border-blue-100 flex justify-between items-center shadow-sm">
                <div>
                   <h4 className="font-black text-blue-900 text-lg mb-1">استعادة نسخة سابقة</h4>
                   <p className="text-xs text-blue-700 opacity-80">اختر ملف الـ .json الذي قمت بتحميله مسبقاً.</p>
                </div>
                <button onClick={triggerFileInput} className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition active:scale-95">استيراد البيانات</button>
                <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={importData} />
             </div>
          </div>
        )}

        {activeTab === 'desktop' && (
          <div className="animate-fade-in space-y-8 max-w-2xl">
            <div className="bg-slate-900 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden">
               <div className="relative z-10">
                  <h4 className="text-3xl font-black mb-4">تشغيل الصيدلية كبرنامج</h4>
                  <p className="text-slate-400 text-sm mb-8 leading-relaxed max-w-md">
                    حوّل صفحة الصيدلية إلى تطبيق حقيقي يظهر على سطح المكتب، يعمل بسرعة أكبر، ويدعم وضع عدم الاتصال بالإنترنت تماماً.
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <button 
                      onClick={handleInstall}
                      className="bg-emerald-500 text-slate-900 px-10 py-5 rounded-[1.5rem] font-black flex items-center gap-3 hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20 active:scale-95"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path fillRule="evenodd" d="M12 2.25a.75.75 0 0 1 .75.75v11.69l3.22-3.22a.75.75 0 1 1 1.06 1.06l-4.5 4.5a.75.75 0 0 1-1.06 0l-4.5-4.5a.75.75 0 1 1 1.06-1.06l3.22 3.22V3a.75.75 0 0 1 .75-.75Zm-9 13.5a.75.75 0 0 1 .75.75v2.25a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5V16.5a.75.75 0 0 1 1.5 0v2.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V16.5a.75.75 0 0 1 .75-.75Z" clipRule="evenodd" /></svg>
                      تثبيت البرنامج الآن
                    </button>
                  </div>
               </div>
               <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 blur-[100px] rounded-full"></div>
            </div>

            <div className="bg-amber-50 p-8 rounded-[2rem] border border-amber-100 flex gap-4">
               <div className="w-12 h-12 bg-amber-200 text-amber-800 rounded-2xl flex items-center justify-center flex-shrink-0 text-xl">💡</div>
               <div>
                  <h5 className="font-black text-amber-900 mb-2">لماذا التثبيت؟</h5>
                  <ul className="text-xs text-amber-800 space-y-2 list-disc pr-4 font-bold opacity-80">
                     <li>ظهور أيقونة الصيدلية على سطح المكتب مباشرة.</li>
                     <li>تخزين البيانات بشكل آمن على جهازك.</li>
                     <li>سرعة في التنقل بين القوائم بدون تحميل.</li>
                     <li>يعمل بدون إنترنت بمجرد فتحه أول مرة.</li>
                  </ul>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const TabButton = ({ active, onClick, label }: { active: boolean, onClick: () => void, label: string }) => (
  <button onClick={onClick} className={`px-8 py-3 rounded-2xl font-black text-sm transition-all duration-300 ${active ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20 translate-y-[-2px]' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'}`}>{label}</button>
);

export default SystemManagement;
