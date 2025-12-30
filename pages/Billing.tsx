
import React, { useState, useMemo, useRef } from 'react';
import { Search, ShoppingCart, Trash2, Printer, CheckCircle, AlertCircle, User, Phone, ClipboardList } from 'lucide-react';
import { Medicine, Sale, SaleItem, ScheduleType } from '../types';
import { STORE_CONFIG } from '../constants';

interface BillingProps {
  medicines: Medicine[];
  setMedicines: React.Dispatch<React.SetStateAction<Medicine[]>>;
  sales: Sale[];
  setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
}

const Billing: React.FC<BillingProps> = ({ medicines, setMedicines, sales, setSales }) => {
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [customer, setCustomer] = useState({ name: '', phone: '' });
  const [prescription, setPrescription] = useState({ required: false, doctor: '', refId: '' });
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'UPI'>('Cash');
  const [showInvoice, setShowInvoice] = useState<Sale | null>(null);

  const searchResults = useMemo(() => {
    if (!searchTerm) return [];
    return medicines.filter(m => 
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      m.salt.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 5);
  }, [searchTerm, medicines]);

  const addToCart = (med: Medicine) => {
    if (med.quantity <= 0) {
      alert("Stock out!");
      return;
    }

    const existing = cart.find(item => item.medicineId === med.id);
    if (existing) {
      if (existing.quantity >= med.quantity) {
        alert("Maximum stock reached in cart!");
        return;
      }
      setCart(cart.map(item => item.medicineId === med.id ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.pricePerUnit } : item));
    } else {
      setCart([...cart, {
        medicineId: med.id,
        name: med.name,
        quantity: 1,
        pricePerUnit: med.mrp,
        gstPercent: med.gstPercent,
        total: med.mrp
      }]);
    }

    if (med.schedule !== ScheduleType.OTC) {
      setPrescription(prev => ({ ...prev, required: true }));
    }
    setSearchTerm('');
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.medicineId !== id));
  };

  const updateQuantity = (id: string, q: number) => {
    const med = medicines.find(m => m.id === id);
    if (!med) return;
    if (q > med.quantity) {
      alert("Insufficient stock!");
      return;
    }
    if (q <= 0) {
      removeFromCart(id);
      return;
    }
    setCart(cart.map(item => item.medicineId === id ? { ...item, quantity: q, total: q * item.pricePerUnit } : item));
  };

  const totals = useMemo(() => {
    const subtotal = cart.reduce((acc, curr) => acc + (curr.total / (1 + curr.gstPercent/100)), 0);
    const totalAmount = cart.reduce((acc, curr) => acc + curr.total, 0);
    return { subtotal, gstTotal: totalAmount - subtotal, totalAmount };
  }, [cart]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (prescription.required && (!prescription.doctor || !prescription.refId)) {
      alert("Doctor name and Prescription Reference ID are required for Schedule H/X medicines.");
      return;
    }

    const newSale: Sale = {
      id: `INV-${Date.now().toString().substr(-6)}`,
      date: new Date().toISOString(),
      customerName: customer.name || 'Walk-in Customer',
      customerPhone: customer.phone,
      items: cart,
      ...totals,
      paymentMethod,
      prescriptionRequired: prescription.required,
      doctorName: prescription.doctor,
      prescriptionRef: prescription.refId
    };

    // Update stock
    setMedicines(prev => prev.map(m => {
      const soldItem = cart.find(ci => ci.medicineId === m.id);
      if (soldItem) {
        return { ...m, quantity: m.quantity - soldItem.quantity };
      }
      return m;
    }));

    setSales(prev => [...prev, newSale]);
    setShowInvoice(newSale);
    // Reset
    setCart([]);
    setCustomer({ name: '', phone: '' });
    setPrescription({ required: false, doctor: '', refId: '' });
  };

  const printInvoice = () => {
    window.print();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative">
      {/* Search & Billing Form */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
            <Search className="w-5 h-5 text-blue-600" />
            <span>Search Medicine</span>
          </h3>
          <div className="relative">
            <input 
              type="text" 
              placeholder="Start typing medicine or salt name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition text-lg"
            />
            {searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl z-10 overflow-hidden">
                {searchResults.map(m => (
                  <button 
                    key={m.id}
                    onClick={() => addToCart(m)}
                    className="w-full p-4 text-left hover:bg-slate-50 border-b border-slate-50 last:border-0 flex justify-between items-center"
                  >
                    <div>
                      <div className="font-bold text-slate-800">{m.name}</div>
                      <div className="text-xs text-slate-400">{m.salt} • {m.batchNumber}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-blue-600">₹{m.mrp}</div>
                      <div className={`text-[10px] ${m.quantity < m.lowStockThreshold ? 'text-amber-500' : 'text-green-500'}`}>
                        In Stock: {m.quantity}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Prescription Tracking */}
        {prescription.required && (
          <div className="bg-orange-50 p-6 rounded-2xl border border-orange-200 space-y-4">
            <div className="flex items-center space-x-2 text-orange-800 font-bold">
              <ClipboardList className="w-5 h-5" />
              <h3>Prescription Details Required</h3>
            </div>
            <p className="text-sm text-orange-700">One or more items in the cart require a valid doctor's prescription for sale (Schedule H/H1/X).</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-orange-800 mb-1">Doctor Name *</label>
                <input 
                  required 
                  placeholder="Dr. Name..."
                  value={prescription.doctor}
                  onChange={e => setPrescription(p => ({...p, doctor: e.target.value}))}
                  className="w-full px-3 py-2 bg-white border border-orange-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-orange-800 mb-1">Prescription Ref ID / No. *</label>
                <input 
                  required 
                  placeholder="Reference number..."
                  value={prescription.refId}
                  onChange={e => setPrescription(p => ({...p, refId: e.target.value}))}
                  className="w-full px-3 py-2 bg-white border border-orange-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>
        )}

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-h-[400px]">
          <h3 className="text-lg font-bold mb-6 flex items-center space-x-2">
            <ShoppingCart className="w-5 h-5 text-slate-400" />
            <span>Cart Items ({cart.length})</span>
          </h3>
          <div className="space-y-4">
            {cart.map((item) => (
              <div key={item.medicineId} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex-1">
                  <div className="font-bold text-slate-800">{item.name}</div>
                  <div className="text-xs text-slate-400">₹{item.pricePerUnit} per unit • GST {item.gstPercent}%</div>
                </div>
                <div className="flex items-center space-x-6">
                  <div className="flex items-center bg-white border border-slate-200 rounded-lg overflow-hidden">
                    <button onClick={() => updateQuantity(item.medicineId, item.quantity - 1)} className="px-3 py-1 hover:bg-slate-50 border-r border-slate-200">-</button>
                    <span className="px-4 py-1 text-sm font-bold min-w-[40px] text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.medicineId, item.quantity + 1)} className="px-3 py-1 hover:bg-slate-50 border-l border-slate-200">+</button>
                  </div>
                  <div className="text-right min-w-[80px]">
                    <div className="font-bold text-slate-800">₹{item.total.toFixed(2)}</div>
                  </div>
                  <button onClick={() => removeFromCart(item.medicineId)} className="p-2 text-slate-400 hover:text-red-600 transition">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
            {cart.length === 0 && (
              <div className="py-20 text-center text-slate-400">
                <ShoppingCart className="w-12 h-12 mx-auto mb-4 opacity-10" />
                <p>Cart is empty. Search medicines to begin billing.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Checkout Sidebar */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm sticky top-24">
          <h3 className="text-lg font-bold mb-6">Order Summary</h3>
          
          <div className="space-y-4 mb-8">
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Customer Name" 
                value={customer.name}
                onChange={e => setCustomer({...customer, name: e.target.value})}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="tel" 
                placeholder="Phone Number" 
                value={customer.phone}
                onChange={e => setCustomer({...customer, phone: e.target.value})}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100 mb-8">
            <div className="flex justify-between text-sm text-slate-500">
              <span>Subtotal</span>
              <span>₹{totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-500">
              <span>Total GST</span>
              <span>₹{totals.gstTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-slate-900 pt-2 border-t border-slate-100">
              <span>Total Amount</span>
              <span>₹{totals.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Payment Method</p>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setPaymentMethod('Cash')}
                className={`py-3 rounded-xl border text-sm font-bold flex flex-col items-center justify-center transition ${
                  paymentMethod === 'Cash' ? 'bg-blue-50 border-blue-600 text-blue-600' : 'bg-white border-slate-200 text-slate-500'
                }`}
              >
                <span>💵 Cash</span>
              </button>
              <button 
                onClick={() => setPaymentMethod('UPI')}
                className={`py-3 rounded-xl border text-sm font-bold flex flex-col items-center justify-center transition ${
                  paymentMethod === 'UPI' ? 'bg-blue-50 border-blue-600 text-blue-600' : 'bg-white border-slate-200 text-slate-500'
                }`}
              >
                <span>📱 UPI</span>
              </button>
            </div>
          </div>

          <button 
            onClick={handleSubmit}
            disabled={cart.length === 0}
            className="w-full py-4 bg-green-600 text-white rounded-xl font-bold text-lg hover:bg-green-700 transition disabled:opacity-50 disabled:bg-slate-300 flex items-center justify-center space-x-2 shadow-xl shadow-green-100"
          >
            <CheckCircle className="w-6 h-6" />
            <span>Generate Invoice</span>
          </button>
        </div>
      </div>

      {/* Invoice Modal / Print Preview */}
      {showInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 no-print p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[95vh] overflow-y-auto">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white shadow-sm">
              <h3 className="font-bold">Invoice Preview</h3>
              <div className="flex space-x-2">
                <button onClick={printInvoice} className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                  <Printer className="w-4 h-4" />
                  <span>Print PDF</span>
                </button>
                <button onClick={() => setShowInvoice(null)} className="p-2 hover:bg-slate-100 rounded-full">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
            </div>

            {/* Actual Invoice Content */}
            <div className="p-8 bg-white text-slate-800 text-xs sm:text-sm" id="invoice-content">
              <div className="text-center mb-8 border-b-2 border-slate-100 pb-6">
                <h1 className="text-2xl font-black uppercase tracking-tight">{STORE_CONFIG.name}</h1>
                <p className="text-slate-500 mt-1">{STORE_CONFIG.address}</p>
                <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-medium">
                  <span className="px-2 py-0.5 bg-slate-100 rounded">Drug Lic: {STORE_CONFIG.dlNumber}</span>
                  <span className="px-2 py-0.5 bg-slate-100 rounded">GSTIN: {STORE_CONFIG.gstin}</span>
                </div>
              </div>

              <div className="flex justify-between mb-8">
                <div className="space-y-1">
                  <p className="font-bold text-slate-500 uppercase text-[10px]">Invoice To</p>
                  <p className="font-bold text-lg">{showInvoice.customerName}</p>
                  <p>{showInvoice.customerPhone}</p>
                  {showInvoice.prescriptionRequired && (
                    <div className="mt-2 p-2 bg-orange-50 border border-orange-100 rounded text-[10px] text-orange-700">
                      <p className="font-bold">Prescription Details:</p>
                      <p>Dr. {showInvoice.doctorName} | Ref: {showInvoice.prescriptionRef}</p>
                    </div>
                  )}
                </div>
                <div className="text-right space-y-1">
                  <p className="font-bold text-slate-500 uppercase text-[10px]">Bill Details</p>
                  <p className="font-black text-lg">{showInvoice.id}</p>
                  <p>{new Date(showInvoice.date).toLocaleString()}</p>
                  <p className="font-medium text-blue-600">Payment: {showInvoice.paymentMethod}</p>
                </div>
              </div>

              <table className="w-full mb-8">
                <thead className="border-b-2 border-slate-800">
                  <tr>
                    <th className="py-2 text-left font-bold uppercase text-[10px]">Item Description</th>
                    <th className="py-2 text-center font-bold uppercase text-[10px]">Qty</th>
                    <th className="py-2 text-right font-bold uppercase text-[10px]">MRP (Incl GST)</th>
                    <th className="py-2 text-right font-bold uppercase text-[10px]">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {showInvoice.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-3">
                        <div className="font-bold">{item.name}</div>
                        <div className="text-[10px] text-slate-400">GST: {item.gstPercent}%</div>
                      </td>
                      <td className="py-3 text-center">{item.quantity}</td>
                      <td className="py-3 text-right">₹{item.pricePerUnit.toFixed(2)}</td>
                      <td className="py-3 text-right font-bold">₹{item.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex justify-end">
                <div className="w-64 space-y-3">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span>₹{showInvoice.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>CGST/SGST Breakup</span>
                    <span>₹{showInvoice.gstTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-black pt-3 border-t-2 border-slate-800">
                    <span>Grand Total</span>
                    <span>₹{showInvoice.totalAmount.toFixed(2)}</span>
                  </div>
                  <p className="text-[10px] text-right italic text-slate-400 mt-2">Amount in words: {showInvoice.totalAmount.toFixed(0)} Rupees Only</p>
                </div>
              </div>

              <div className="mt-12 text-center border-t border-slate-100 pt-8 space-y-2">
                <p className="font-bold text-slate-400 uppercase tracking-widest text-[10px]">Thank You for Visiting!</p>
                <p className="text-[10px] text-slate-400">Please check medicines before leaving. Scheduled drugs once sold cannot be returned.</p>
                <div className="pt-4 opacity-30 flex justify-center">
                   <div className="w-24 h-24 bg-slate-200 flex items-center justify-center border border-slate-400">QR CODE</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const X = ({ className, ...props }: any) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
    {...props}
  >
    <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
  </svg>
);

export default Billing;
