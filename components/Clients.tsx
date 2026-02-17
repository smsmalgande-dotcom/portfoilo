
import React, { useState, useMemo } from 'react';
import { Client } from '../types';

interface Props {
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  onLog: (action: string, details: string) => void;
}

const Clients: React.FC<Props> = ({ clients, setClients, onLog }) => {
  const [filter, setFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [newClient, setNewClient] = useState({
    name: '',
    phone: ''
  });

  const filtered = useMemo(() => {
    const term = filter.toLowerCase();
    return clients.filter(c => 
      c.name.toLowerCase().includes(term) || 
      c.phone.includes(term) || 
      c.id.toLowerCase().includes(term)
    );
  }, [filter, clients]);

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient.name || !newClient.phone) return;

    // Check if phone already exists
    if (clients.find(c => c.phone === newClient.phone)) {
      alert("هذا العميل مسجل بالفعل برقم الهاتف هذا.");
      return;
    }

    const client: Client = {
      id: 'CL-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      name: newClient.name,
      phone: newClient.phone,
      createdAt: new Date().toISOString()
    };

    setClients(prev => [...prev, client]);
    onLog('إضافة عميل', `تم إضافة العميل ${client.name} (كود: ${client.id})`);
    setIsModalOpen(false);
    setNewClient({ name: '', phone: '' });
  };

  const deleteClient = (id: string, name: string) => {
    if (confirm(`هل أنت متأكد من حذف بيانات العميل ${name}؟`)) {
      setClients(prev => prev.filter(c => c.id !== id));
      onLog('حذف عميل', `تم حذف بيانات العميل ${name}`);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-6 border-b flex flex-wrap gap-4 justify-between items-center bg-slate-50/50">
        <div className="relative w-full md:w-80">
           <input 
            type="text" 
            placeholder="ابحث بالاسم، رقم الهاتف، أو الكود..." 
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
          <span>تسجيل عميل جديد</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-6 py-4 font-bold text-slate-600 text-xs">كود العميل</th>
              <th className="px-6 py-4 font-bold text-slate-600 text-xs">اسم العميل</th>
              <th className="px-6 py-4 font-bold text-slate-600 text-xs">رقم الهاتف</th>
              <th className="px-6 py-4 font-bold text-slate-600 text-xs">تاريخ التسجيل</th>
              <th className="px-6 py-4 font-bold text-slate-600 text-xs">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map(client => (
              <tr key={client.id} className="hover:bg-slate-50/80 transition-colors group">
                <td className="px-6 py-4">
                  <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded text-slate-600 font-bold">
                    {client.id}
                  </span>
                </td>
                <td className="px-6 py-4 font-bold text-slate-800 text-sm">{client.name}</td>
                <td className="px-6 py-4 text-xs font-bold text-emerald-600">{client.phone}</td>
                <td className="px-6 py-4 text-xs text-slate-500">
                  {new Date(client.createdAt).toLocaleDateString('ar-EG')}
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg">تعديل</button>
                    <button 
                      onClick={() => deleteClient(client.id, client.name)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                    >
                      حذف
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="p-12 text-center text-slate-400">لم يتم العثور على عملاء</div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b bg-slate-50 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">تسجيل عميل جديد</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleAddClient} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">اسم العميل *</label>
                <input required type="text" className="w-full px-3 py-2 bg-slate-50 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">رقم الهاتف *</label>
                <input required type="text" className="w-full px-3 py-2 bg-slate-50 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" value={newClient.phone} onChange={e => setNewClient({...newClient, phone: e.target.value})} />
              </div>
              <div className="pt-4 flex gap-3">
                 <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg hover:bg-emerald-700 transition">حفظ العميل</button>
                 <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;
