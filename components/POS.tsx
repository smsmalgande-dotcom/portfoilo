
import React, { useState, useMemo } from 'react';
import { Medicine, Sale, SaleItem, Client, User } from '../types';
import { PHARMACY_NAME, Icons } from '../constants';

interface Props {
  medicines: Medicine[];
  onSaleComplete: (sale: Sale, clientData?: Client) => void;
  clients: Client[];
  currentUser: User;
}

const POS: React.FC<Props> = ({ medicines, onSaleComplete, clients, currentUser }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('cash');
  const [discount, setDiscount] = useState<number>(0);
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  const [clientSearch, setClientSearch] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');

  const filteredMedicines = useMemo(() => {
    if (!searchTerm) return [];
    const term = searchTerm.toLowerCase();
    return medicines.filter(m => 
      m.name.toLowerCase().includes(term) || 
      m.genericName.toLowerCase().includes(term) || 
      m.barcode.includes(term)
    );
  }, [searchTerm, medicines]);

  const foundClients = useMemo(() => {
    if (!clientSearch) return [];
    const term = clientSearch.toLowerCase();
    return clients.filter(c => 
      c.phone.includes(term) || 
      c.id.toLowerCase().includes(term) || 
      c.name.toLowerCase().includes(term)
    );
  }, [clientSearch, clients]);

  const addToCart = (med: Medicine) => {
    if (med.stock <= 0) {
      alert('عذراً، هذا المنتج غير متوفر في المخزن حالياً.');
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.medicineId === med.id);
      if (existing) {
        if (existing.quantity >= med.stock) {
           alert('لا يمكن تجاوز الكمية المتاحة بالمخزن.');
           return prev;
        }
        return prev.map(item => 
          item.medicineId === med.id 
            ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.unitPrice }
            : item
        );
      }
      return [...prev, {
        medicineId: med.id,
        name: med.name,
        quantity: 1,
        unitPrice: med.price,
        costPrice: med.costPrice,
        total: med.price
      }];
    });
    setSearchTerm('');
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.medicineId !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.medicineId === id) {
        const med = medicines.find(m => m.id === id);
        const newQty = Math.max(1, item.quantity + delta);
        if (med && newQty > med.stock) {
           alert('لا يمكن تجاوز الكمية المتاحة بالمخزن.');
           return item;
        }
        return { ...item, quantity: newQty, total: newQty * item.unitPrice };
      }
      return item;
    }));
  };

  const subtotal = cart.reduce((acc, curr) => acc + curr.total, 0);
  const finalTotal = Math.max(0, subtotal - discount);
  const totalCost = cart.reduce((acc, curr) => acc + (curr.costPrice * curr.quantity), 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;

    let clientToUse: Client | undefined;
    if (!selectedClient && newClientName && newClientPhone) {
      const existing = clients.find(c => c.phone === newClientPhone);
      if (existing) {
        clientToUse = existing;
      } else {
        clientToUse = {
          id: 'CL-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
          name: newClientName,
          phone: newClientPhone,
          createdAt: new Date().toISOString()
        };
      }
    } else if (selectedClient) {
      clientToUse = selectedClient;
    }

    const newSale: Sale = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      timestamp: new Date().toISOString(),
      items: [...cart],
      subtotal,
      discount,
      totalAmount: finalTotal,
      totalCost,
      paymentMethod,
      clientId: clientToUse?.id,
      clientName: clientToUse?.name,
      clientPhone: clientToUse?.phone
    };

    onSaleComplete(newSale, selectedClient ? undefined : clientToUse);
    setLastSale(newSale);
    setCart([]);
    setDiscount(0);
    setSelectedClient(null);
    setNewClientName('');
    setNewClientPhone('');
    setClientSearch('');
    setShowReceiptModal(true);
  };

  const sendWhatsApp = () => {
    if (!lastSale) return;
    const phone = lastSale.clientPhone || "";
    let message = `*فاتورة من ${PHARMACY_NAME}*\n`;
    message += `رقم الفاتورة: ${lastSale.id}\n`;
    message += `التاريخ: ${new Date(lastSale.timestamp).toLocaleString('ar-EG')}\n`;
    message += `الصيدلي: د. ${currentUser.username}\n`;
    message += `العميل: ${lastSale.clientName || 'نقدي'}\n`;
    message += `------------------\n`;
    lastSale.items.forEach(item => {
      message += `${item.name} | ${item.quantity} x ${item.unitPrice} = ${item.total} ج.م\n`;
    });
    message += `------------------\n`;
    if (lastSale.discount > 0) {
      message += `المجموع: ${lastSale.subtotal} ج.م\n`;
      message += `الخصم: -${lastSale.discount} ج.م\n`;
    }
    message += `*الإجمالي النهائي: ${lastSale.totalAmount} ج.م*\n`;
    message += `نتمنى لكم الشفاء العاجل.`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${phone}?text=${encoded}`, '_blank');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Hidden Print Receipt */}
      <div id="print-receipt" className="hidden">
        <div style={{ textAlign: 'center', marginBottom: '15px' }}>
          <h2>{PHARMACY_NAME}</h2>
          <p>الدكتور صيدلي / {currentUser.username}</p>
          <hr />
          <p>رقم الفاتورة: {lastSale?.id}</p>
          <p>{lastSale ? new Date(lastSale.timestamp).toLocaleString('ar-EG') : ''}</p>
        </div>
        <div>
          <p>العميل: {lastSale?.clientName || 'نقدي'}</p>
          {lastSale?.clientPhone && <p>الهاتف: {lastSale.clientPhone}</p>}
        </div>
        <table style={{ width: '100%', textAlign: 'right', marginTop: '10px' }}>
          <thead>
            <tr><th>الصنف</th><th>ك</th><th>س</th><th>إجمالي</th></tr>
          </thead>
          <tbody>
            {lastSale?.items.map(item => (
              <tr key={item.medicineId}>
                <td>{item.name}</td><td>{item.quantity}</td><td>{item.unitPrice}</td><td>{item.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ marginTop: '20px', textAlign: 'left', fontWeight: 'bold' }}>
          {lastSale && lastSale.discount > 0 && (
            <>
              <p>المجموع: {lastSale.subtotal} ج.م</p>
              <p>الخصم: -{lastSale.discount} ج.م</p>
            </>
          )}
          <p style={{ fontSize: '1.2rem' }}>الإجمالي: {lastSale?.totalAmount} ج.م</p>
        </div>
      </div>

      {/* MODAL PREVIEW */}
      {showReceiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
           <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-slide-up">
              <div className="p-6 border-b bg-emerald-50 flex justify-between items-center">
                 <h3 className="text-xl font-bold text-emerald-900">معاينة الفاتورة</h3>
                 <button onClick={() => setShowReceiptModal(false)} className="text-slate-400 hover:text-slate-600">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                 </button>
              </div>
              <div className="p-8 space-y-4 max-h-[60vh] overflow-y-auto">
                 <div className="text-center border-b pb-4">
                    <h4 className="text-2xl font-black text-slate-800">{PHARMACY_NAME}</h4>
                    <p className="text-sm text-slate-500">فاتورة مبيعات # {lastSale?.id}</p>
                 </div>
                 <div className="space-y-2 text-sm text-slate-600">
                    <div className="flex justify-between"><span>العميل:</span><span className="font-bold">{lastSale?.clientName || 'نقدي'}</span></div>
                    <div className="flex justify-between"><span>الهاتف:</span><span>{lastSale?.clientPhone || '-'}</span></div>
                    <div className="flex justify-between"><span>التاريخ:</span><span>{lastSale && new Date(lastSale.timestamp).toLocaleString('ar-EG')}</span></div>
                 </div>
                 <div className="border-t pt-4">
                    {lastSale?.items.map(it => (
                      <div key={it.medicineId} className="flex justify-between text-sm mb-2">
                         <span>{it.name} (x{it.quantity})</span>
                         <span className="font-bold">{it.total} ج.م</span>
                      </div>
                    ))}
                 </div>
                 <div className="border-t pt-4 space-y-2">
                    {lastSale && lastSale.discount > 0 && (
                      <>
                        <div className="flex justify-between text-slate-500">
                          <span>المجموع:</span>
                          <span>{lastSale.subtotal} ج.م</span>
                        </div>
                        <div className="flex justify-between text-rose-500 font-bold">
                          <span>الخصم:</span>
                          <span>-{lastSale.discount} ج.م</span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between text-xl font-black text-emerald-700">
                      <span>الإجمالي:</span>
                      <span>{lastSale?.totalAmount} ج.م</span>
                    </div>
                 </div>
              </div>
              <div className="p-6 bg-slate-50 flex gap-3">
                 <button onClick={() => window.print()} className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-emerald-700 transition">طباعة</button>
                 <button onClick={sendWhatsApp} className="flex-1 bg-green-500 text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-green-600 transition flex items-center justify-center gap-2">
                    <span>واتساب</span>
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Main POS UI */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="relative">
            <input
              type="text"
              placeholder="ابحث بالاسم، المادة الفعالة، أو الباركود..."
              className="w-full pl-12 pr-4 py-4 rounded-xl bg-slate-100 border-none focus:ring-2 focus:ring-emerald-500 transition outline-none text-lg"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
            </div>
          </div>

          {filteredMedicines.length > 0 && (
            <div className="mt-4 border rounded-xl overflow-hidden divide-y max-h-60 overflow-y-auto shadow-sm">
              {filteredMedicines.map(med => (
                <button
                  key={med.id}
                  onClick={() => addToCart(med)}
                  className="w-full p-4 flex justify-between items-center hover:bg-emerald-50 transition text-right"
                >
                  <div className="flex-1">
                    <p className="font-bold text-slate-800">{med.name}</p>
                    <p className="text-xs text-emerald-600 font-medium">{med.genericName}</p>
                  </div>
                  <div className="text-left">
                    <p className="text-emerald-600 font-bold">{med.price} ج.م</p>
                    <p className={`text-xs ${med.stock < 10 ? 'text-red-500 font-bold' : 'text-slate-400'}`}>المخزون: {med.stock}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Client Management */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
           <div className="flex items-center gap-2 mb-4 text-emerald-800">
            <Icons.Clients />
            <h3 className="font-bold">قاعدة بيانات العملاء (بحث وتسجيل)</h3>
           </div>

           {selectedClient ? (
             <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex justify-between items-center">
                <div>
                   <p className="font-bold text-emerald-900">{selectedClient.name}</p>
                   <p className="text-xs text-emerald-600">رقم الهاتف: {selectedClient.phone} | الكود: {selectedClient.id}</p>
                </div>
                <button onClick={() => setSelectedClient(null)} className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg font-bold">تغيير العميل</button>
             </div>
           ) : (
             <div className="space-y-4">
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="ابحث بالاسم، رقم التليفون، أو الكود..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    value={clientSearch}
                    onChange={e => setClientSearch(e.target.value)}
                  />
                  {foundClients.length > 0 && (
                    <div className="absolute top-full left-0 w-full bg-white border shadow-2xl rounded-xl mt-1 z-20 max-h-40 overflow-y-auto">
                      {foundClients.map(c => (
                        <button 
                          key={c.id} 
                          className="w-full p-3 text-right hover:bg-emerald-50 border-b last:border-0 flex justify-between items-center"
                          onClick={() => setSelectedClient(c)}
                        >
                          <div>
                            <p className="font-bold text-slate-800">{c.name}</p>
                            <p className="text-xs text-slate-500">{c.phone}</p>
                          </div>
                          <span className="text-[10px] font-mono bg-slate-100 px-2 py-1 rounded">{c.id}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <input type="text" placeholder="اسم العميل الجديد" className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" value={newClientName} onChange={e => setNewClientName(e.target.value)} />
                   <input type="text" placeholder="رقم الهاتف" className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" value={newClientPhone} onChange={e => setNewClientPhone(e.target.value)} />
                </div>
             </div>
           )}
        </div>
      </div>

      {/* Cart Summary */}
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 flex flex-col overflow-hidden max-h-[85vh] sticky top-8">
        <div className="p-6 border-b bg-slate-50 flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800">سلة المشتريات</h3>
          <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full font-bold text-xs">{cart.length} أصناف</div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-slate-300 opacity-60"><p className="font-bold">ابدأ بإضافة الأدوية</p></div>
          ) : (
            cart.map(item => (
              <div key={item.medicineId} className="bg-white border border-slate-100 p-3 rounded-xl shadow-sm hover:shadow transition group">
                <div className="flex justify-between mb-2">
                  <p className="font-bold text-sm text-slate-800">{item.name}</p>
                  <button onClick={() => removeFromCart(item.medicineId)} className="text-slate-300 hover:text-red-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                      <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                    </svg>
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 bg-slate-100 rounded-lg p-1">
                    <button onClick={() => updateQuantity(item.medicineId, -1)} className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm">-</button>
                    <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.medicineId, 1)} className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm">+</button>
                  </div>
                  <div className="text-left font-bold text-emerald-600">{item.total} ج.م</div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-white border-t space-y-4 shadow-inner">
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm text-slate-500">
               <span>المجموع قبل الخصم</span>
               <span>{subtotal.toFixed(2)} ج.م</span>
            </div>
            <div className="flex justify-between items-center text-sm">
               <span className="text-slate-500">قيمة الخصم</span>
               <div className="relative w-32">
                 <input 
                  type="number" 
                  className="w-full pl-8 pr-2 py-1 text-left bg-rose-50 border border-rose-100 rounded font-bold text-rose-600 outline-none"
                  value={discount || ''}
                  onChange={(e) => setDiscount(Number(e.target.value))}
                  placeholder="0.00"
                 />
                 <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-rose-400 font-bold">ج.م</span>
               </div>
            </div>
            <div className="flex justify-between items-center text-xl pt-2 border-t">
               <span className="text-slate-500 font-medium">الإجمالي النهائي</span>
               <span className="font-black text-emerald-700">{finalTotal.toFixed(2)} ج.م</span>
            </div>
          </div>

          <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
            <button onClick={() => setPaymentMethod('cash')} className={`flex-1 py-3 rounded-lg text-sm font-bold transition ${paymentMethod === 'cash' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}>نقدي</button>
            <button onClick={() => setPaymentMethod('card')} className={`flex-1 py-3 rounded-lg text-sm font-bold transition ${paymentMethod === 'card' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}>فيزا</button>
          </div>
          <button disabled={cart.length === 0} onClick={handleCheckout} className={`w-full py-5 rounded-2xl font-bold text-white shadow-lg flex items-center justify-center gap-3 transition-all ${cart.length === 0 ? 'bg-slate-300' : 'bg-emerald-600 hover:bg-emerald-700 active:scale-95'}`}>
            <span>إتمام البيع وعرض الفاتورة</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default POS;
