
import React, { useMemo } from 'react';
import { FileText, Download, TrendingUp, DollarSign, Calendar, IndianRupee } from 'lucide-react';
import { Medicine, Sale } from '../types';

interface ReportsProps {
  medicines: Medicine[];
  sales: Sale[];
}

const Reports: React.FC<ReportsProps> = ({ medicines, sales }) => {
  const reportStats = useMemo(() => {
    const totalSales = sales.reduce((acc, curr) => acc + curr.totalAmount, 0);
    const totalGst = sales.reduce((acc, curr) => acc + curr.gstTotal, 0);
    const stockValue = medicines.reduce((acc, curr) => acc + (curr.quantity * curr.purchasePrice), 0);
    
    // Top selling drugs (mock logic based on frequency in sales)
    const drugFrequency: Record<string, number> = {};
    sales.forEach(s => s.items.forEach(i => {
      drugFrequency[i.name] = (drugFrequency[i.name] || 0) + i.quantity;
    }));
    const topDrugs = Object.entries(drugFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return { totalSales, totalGst, stockValue, topDrugs };
  }, [medicines, sales]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Business Reports</h1>
          <p className="text-slate-500">Analytics, GST compliance and audit logs</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-100">
            <Download className="w-4 h-4" />
            <span>Download All Reports</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-700">Total Revenue</h3>
          </div>
          <p className="text-3xl font-black text-slate-900">₹{reportStats.totalSales.toFixed(2)}</p>
          <p className="text-xs text-slate-400 mt-2">Lifetime sales calculated from billing history</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <IndianRupee className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-700">GST Collected</h3>
          </div>
          <p className="text-3xl font-black text-slate-900">₹{reportStats.totalGst.toFixed(2)}</p>
          <p className="text-xs text-slate-400 mt-2">Audit-ready CGST + SGST accumulation</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Calendar className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-700">Stock Valuation</h3>
          </div>
          <p className="text-3xl font-black text-slate-900">₹{reportStats.stockValue.toFixed(2)}</p>
          <p className="text-xs text-slate-400 mt-2">Valuation based on purchase price</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Fast Moving Drugs */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold mb-6">Fast Moving Medicines</h3>
          <div className="space-y-4">
            {reportStats.topDrugs.map(([name, qty], idx) => (
              <div key={name} className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 flex items-center justify-center bg-slate-100 rounded-full text-xs font-bold text-slate-500">
                    #{idx + 1}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">{name}</p>
                    <p className="text-xs text-slate-400">Total quantity sold</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-blue-600">{qty} Units</p>
                </div>
              </div>
            ))}
            {reportStats.topDrugs.length === 0 && (
               <p className="text-center py-10 text-slate-400">Record sales to see top performers</p>
            )}
          </div>
        </div>

        {/* Audit Log / Report Links */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold mb-6">Download Compliance Reports</h3>
          <div className="grid grid-cols-1 gap-4">
            <ReportItem 
              title="GSTR-1 Monthly Return" 
              desc="Detailed breakdown of sales and tax liability" 
              icon={<FileText className="w-5 h-5" />} 
            />
            <ReportItem 
              title="Schedule H Registry" 
              desc="Required for Drug Control audits" 
              icon={<FileText className="w-5 h-5" />} 
            />
            <ReportItem 
              title="Expiry Audit Report" 
              desc="List of expired and expiring batches" 
              icon={<FileText className="w-5 h-5" />} 
            />
            <ReportItem 
              title="Stock Valuation Statement" 
              desc="Asset report for financial year-end" 
              icon={<FileText className="w-5 h-5" />} 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const ReportItem = ({ title, desc, icon }: { title: string, desc: string, icon: React.ReactNode }) => (
  <button className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-blue-50 transition border border-slate-100 text-left group">
    <div className="flex items-center space-x-4">
      <div className="p-2 bg-white rounded-lg shadow-sm text-slate-400 group-hover:text-blue-600 transition">
        {icon}
      </div>
      <div>
        <p className="font-bold text-slate-800">{title}</p>
        <p className="text-xs text-slate-500">{desc}</p>
      </div>
    </div>
    <Download className="w-4 h-4 text-slate-400" />
  </button>
);

export default Reports;
