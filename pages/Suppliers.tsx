
import React, { useState } from 'react';
import { Users, Plus, Phone, Mail, MapPin, Hash, Trash2, Edit2 } from 'lucide-react';
import { Supplier, UserRole } from '../types';

interface SuppliersProps {
  suppliers: Supplier[];
  setSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>;
  userRole: UserRole;
}

const Suppliers: React.FC<SuppliersProps> = ({ suppliers, setSuppliers, userRole }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newSupp: Supplier = {
      id: editingSupplier?.id || Math.random().toString(36).substr(2, 9),
      name: formData.get('name') as string,
      dlNumber: formData.get('dlNumber') as string,
      gstin: formData.get('gstin') as string,
      phone: formData.get('phone') as string,
      address: formData.get('address') as string,
    };

    if (editingSupplier) {
      setSuppliers(prev => prev.map(s => s.id === editingSupplier.id ? newSupp : s));
    } else {
      setSuppliers(prev => [...prev, newSupp]);
    }
    setIsModalOpen(false);
    setEditingSupplier(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Suppliers & Distributors</h1>
          <p className="text-slate-500">Manage your pharmacy procurement contacts</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-100"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Supplier</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {suppliers.map((supp) => (
          <div key={supp.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                <Users className="w-6 h-6" />
              </div>
              <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition">
                <button 
                  onClick={() => {setEditingSupplier(supp); setIsModalOpen(true);}}
                  className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => userRole === UserRole.ADMIN && setSuppliers(prev => prev.filter(s => s.id !== supp.id))}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-4">{supp.name}</h3>
            <div className="space-y-3 text-sm text-slate-600">
              <div className="flex items-center space-x-3">
                <Hash className="w-4 h-4 text-slate-400" />
                <span>GSTIN: {supp.gstin}</span>
              </div>
              <div className="flex items-center space-x-3">
                <ShieldCheck className="w-4 h-4 text-slate-400" />
                <span>DL No: {supp.dlNumber}</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-slate-400" />
                <span>{supp.phone}</span>
              </div>
              <div className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-slate-400 mt-1" />
                <span>{supp.address}</span>
              </div>
            </div>
          </div>
        ))}
        {suppliers.length === 0 && (
          <div className="md:col-span-2 xl:col-span-3 py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200 text-center text-slate-400">
             No suppliers registered yet.
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800">{editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}</h3>
              <button onClick={() => {setIsModalOpen(false); setEditingSupplier(null);}} className="p-2 hover:bg-slate-100 rounded-full">
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Company/Supplier Name *</label>
                <input required name="name" defaultValue={editingSupplier?.name} className="w-full px-4 py-2 border border-slate-200 rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">GSTIN</label>
                  <input name="gstin" defaultValue={editingSupplier?.gstin} className="w-full px-4 py-2 border border-slate-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Drug License No</label>
                  <input name="dlNumber" defaultValue={editingSupplier?.dlNumber} className="w-full px-4 py-2 border border-slate-200 rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number *</label>
                <input required name="phone" defaultValue={editingSupplier?.phone} className="w-full px-4 py-2 border border-slate-200 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Address</label>
                <textarea name="address" rows={3} defaultValue={editingSupplier?.address} className="w-full px-4 py-2 border border-slate-200 rounded-lg" />
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 text-slate-600">Cancel</button>
                <button type="submit" className="px-8 py-2 bg-blue-600 text-white font-bold rounded-lg shadow-lg shadow-blue-100">Save Supplier</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const ShieldCheck = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>
);

const X = ({ className, ...props }: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);

export default Suppliers;
