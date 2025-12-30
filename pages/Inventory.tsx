
import React, { useState } from 'react';
/* Added missing Package and X icons to the import list */
import { Search, Plus, Filter, Download, Trash2, Edit2, AlertCircle, Package, X } from 'lucide-react';
import { Medicine, UserRole, ScheduleType } from '../types';

interface InventoryProps {
  medicines: Medicine[];
  setMedicines: React.Dispatch<React.SetStateAction<Medicine[]>>;
  userRole: UserRole;
}

const Inventory: React.FC<InventoryProps> = ({ medicines, setMedicines, userRole }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);

  const filteredMedicines = medicines.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.salt.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.batchNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id: string) => {
    if (userRole !== UserRole.ADMIN) {
      alert("Staff cannot delete records.");
      return;
    }
    if (confirm("Are you sure you want to remove this medicine?")) {
      setMedicines(prev => prev.filter(m => m.id !== id));
    }
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newMed: Medicine = {
      id: editingMedicine?.id || Math.random().toString(36).substr(2, 9),
      name: formData.get('name') as string,
      brand: formData.get('brand') as string,
      salt: formData.get('salt') as string,
      schedule: formData.get('schedule') as ScheduleType,
      batchNumber: formData.get('batchNumber') as string,
      expiryDate: formData.get('expiryDate') as string,
      mfgDate: formData.get('mfgDate') as string,
      quantity: Number(formData.get('quantity')),
      unit: formData.get('unit') as any,
      purchasePrice: Number(formData.get('purchasePrice')),
      mrp: Number(formData.get('mrp')),
      gstPercent: Number(formData.get('gstPercent')) as any,
      manufacturer: formData.get('manufacturer') as string,
      lowStockThreshold: Number(formData.get('lowStockThreshold')) || 10,
    };

    if (editingMedicine) {
      setMedicines(prev => prev.map(m => m.id === editingMedicine.id ? newMed : m));
    } else {
      setMedicines(prev => [...prev, newMed]);
    }
    setIsModalOpen(false);
    setEditingMedicine(null);
  };

  const isExpired = (date: string) => new Date(date) < new Date();
  const isExpiringSoon = (date: string) => {
    const d = new Date(date);
    const today = new Date();
    const limit = new Date();
    limit.setDate(today.getDate() + 90);
    return d > today && d < limit;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Medicine Stock</h1>
          <p className="text-slate-500">Manage batches, pricing and compliance</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition shadow-sm">
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-100"
          >
            <Plus className="w-4 h-4" />
            <span>Add Medicine</span>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by name, salt, or batch..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
          />
        </div>
        <button className="flex items-center space-x-2 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition">
          <Filter className="w-4 h-4" />
          <span>Filters</span>
        </button>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Medicine & Salt</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Batch/Exp</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Stock</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Pricing</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMedicines.map((med) => (
                <tr key={med.id} className="hover:bg-slate-50 transition group">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-800">{med.name}</div>
                    <div className="text-xs text-slate-400 truncate max-w-xs">{med.salt}</div>
                    <div className="mt-1">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        med.schedule === ScheduleType.OTC ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {med.schedule}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-slate-700">Batch: {med.batchNumber}</div>
                    <div className={`text-xs flex items-center mt-1 font-medium ${
                      isExpired(med.expiryDate) ? 'text-red-600' : isExpiringSoon(med.expiryDate) ? 'text-amber-600' : 'text-slate-400'
                    }`}>
                      {isExpired(med.expiryDate) && <AlertCircle className="w-3 h-3 mr-1" />}
                      Exp: {new Date(med.expiryDate).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className={`text-sm font-bold ${med.quantity <= med.lowStockThreshold ? 'text-amber-600' : 'text-slate-700'}`}>
                      {med.quantity} {med.unit}s
                    </div>
                    {med.quantity <= med.lowStockThreshold && <div className="text-[10px] text-amber-500 font-semibold">Low Stock</div>}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-slate-800">MRP: ₹{med.mrp}</div>
                    <div className="text-[10px] text-slate-400">GST: {med.gstPercent}%</div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button 
                        onClick={() => { setEditingMedicine(med); setIsModalOpen(true); }}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(med.id)}
                        className={`p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition ${userRole !== UserRole.ADMIN ? 'opacity-30 cursor-not-allowed' : ''}`}
                        disabled={userRole !== UserRole.ADMIN}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredMedicines.length === 0 && (
            <div className="py-20 text-center text-slate-400">
              <Package className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>No medicines found</p>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="text-xl font-bold text-slate-800">{editingMedicine ? 'Edit Medicine' : 'Add New Medicine'}</h3>
              <button onClick={() => {setIsModalOpen(false); setEditingMedicine(null);}} className="p-2 hover:bg-slate-100 rounded-full">
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Medicine Name *</label>
                  <input required name="name" defaultValue={editingMedicine?.name} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Brand Name</label>
                  <input name="brand" defaultValue={editingMedicine?.brand} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Salt Composition *</label>
                  <input required name="salt" defaultValue={editingMedicine?.salt} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Batch Number *</label>
                  <input required name="batchNumber" defaultValue={editingMedicine?.batchNumber} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Schedule Type</label>
                  <select name="schedule" defaultValue={editingMedicine?.schedule || ScheduleType.OTC} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
                    <option value={ScheduleType.OTC}>OTC</option>
                    <option value={ScheduleType.H}>Schedule H</option>
                    <option value={ScheduleType.H1}>Schedule H1</option>
                    <option value={ScheduleType.X}>Schedule X</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Manufacturing Date</label>
                  <input type="date" name="mfgDate" defaultValue={editingMedicine?.mfgDate} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Expiry Date *</label>
                  <input required type="date" name="expiryDate" defaultValue={editingMedicine?.expiryDate} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Current Stock *</label>
                  <div className="flex space-x-2">
                    <input required type="number" name="quantity" defaultValue={editingMedicine?.quantity} className="flex-1 px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                    <select name="unit" defaultValue={editingMedicine?.unit || 'Strip'} className="w-1/3 px-2 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="Tablet">Tablet</option>
                      <option value="Strip">Strip</option>
                      <option value="Bottle">Bottle</option>
                      <option value="Injection">Injection</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Low Stock Threshold</label>
                  <input type="number" name="lowStockThreshold" defaultValue={editingMedicine?.lowStockThreshold || 10} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="grid grid-cols-3 gap-4 md:col-span-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Pur. Price</label>
                    <input type="number" step="0.01" name="purchasePrice" defaultValue={editingMedicine?.purchasePrice} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Selling MRP *</label>
                    <input required type="number" step="0.01" name="mrp" defaultValue={editingMedicine?.mrp} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">GST %</label>
                    <select name="gstPercent" defaultValue={editingMedicine?.gstPercent || 12} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="5">5%</option>
                      <option value="12">12%</option>
                      <option value="18">18%</option>
                    </select>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Manufacturer</label>
                  <input name="manufacturer" defaultValue={editingMedicine?.manufacturer} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => {setIsModalOpen(false); setEditingMedicine(null);}}
                  className="px-6 py-2 text-slate-600 font-medium hover:bg-slate-50 rounded-lg"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-8 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-100"
                >
                  Save Medicine
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
