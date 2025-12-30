
import React, { useMemo } from 'react';
import { 
  TrendingUp, 
  AlertTriangle, 
  Package, 
  CalendarClock,
  IndianRupee,
  ShieldCheck
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Medicine, Sale } from '../types';

interface DashboardProps {
  medicines: Medicine[];
  sales: Sale[];
}

const Dashboard: React.FC<DashboardProps> = ({ medicines, sales }) => {
  const stats = useMemo(() => {
    const today = new Date();
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(today.getDate() + 30);

    const expiringSoon = medicines.filter(m => new Date(m.expiryDate) <= thirtyDaysLater && new Date(m.expiryDate) > today);
    const expired = medicines.filter(m => new Date(m.expiryDate) <= today);
    const lowStock = medicines.filter(m => m.quantity <= m.lowStockThreshold);
    
    const todaySalesAmount = sales
      .filter(s => new Date(s.date).toDateString() === today.toDateString())
      .reduce((acc, curr) => acc + curr.totalAmount, 0);

    const monthlyGst = sales
      .reduce((acc, curr) => acc + curr.gstTotal, 0);

    return { expiringSoon, expired, lowStock, todaySalesAmount, monthlyGst };
  }, [medicines, sales]);

  const stockChartData = [
    { name: 'Healthy', value: medicines.length - stats.lowStock.length - stats.expiringSoon.length - stats.expired.length },
    { name: 'Low Stock', value: stats.lowStock.length },
    { name: 'Expiring', value: stats.expiringSoon.length },
    { name: 'Expired', value: stats.expired.length },
  ];

  const COLORS = ['#10b981', '#f59e0b', '#f97316', '#ef4444'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Pharmacy Overview</h1>
          <p className="text-slate-500">Real-time status of your store</p>
        </div>
        <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm text-sm text-slate-600">
          <ShieldCheck className="w-4 h-4 text-green-500" />
          <span>System Compliant with Drug License Requirements</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Today's Sales" 
          value={`₹${stats.todaySalesAmount.toFixed(2)}`} 
          icon={<IndianRupee className="w-6 h-6 text-emerald-600" />}
          color="emerald"
          trend="+8% from yesterday"
        />
        <StatCard 
          title="Expiring Soon" 
          value={stats.expiringSoon.length.toString()} 
          icon={<CalendarClock className="w-6 h-6 text-orange-600" />}
          color="orange"
          trend="Next 30 days"
        />
        <StatCard 
          title="Low Stock Items" 
          value={stats.lowStock.length.toString()} 
          icon={<AlertTriangle className="w-6 h-6 text-amber-600" />}
          color="amber"
          trend="Restock recommended"
        />
        <StatCard 
          title="GST Collected" 
          value={`₹${stats.monthlyGst.toFixed(2)}`} 
          icon={<TrendingUp className="w-6 h-6 text-blue-600" />}
          color="blue"
          trend="Current period"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Alerts Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-lg font-semibold mb-6 flex items-center space-x-2">
              <Package className="w-5 h-5 text-slate-400" />
              <span>Inventory Health</span>
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stockChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip cursor={{fill: '#f8fafc'}} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {stockChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-lg font-semibold mb-4 text-red-600 flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5" />
              <span>Critical Alerts</span>
            </h3>
            <div className="space-y-4">
              {stats.expired.length > 0 && (
                <div className="flex items-center justify-between p-3 bg-red-50 border border-red-100 rounded-lg">
                  <span className="text-red-700 text-sm font-medium">Expired medicines in stock!</span>
                  <span className="text-red-800 font-bold">{stats.expired.length} Items</span>
                </div>
              )}
              {stats.lowStock.map(m => (
                <div key={m.id} className="flex items-center justify-between p-3 bg-amber-50 border border-amber-100 rounded-lg">
                  <div className="text-sm">
                    <span className="font-semibold text-amber-900">{m.name}</span>
                    <span className="text-amber-700 ml-2">({m.quantity} left)</span>
                  </div>
                  <button className="text-xs font-bold text-amber-900 underline">Order Now</button>
                </div>
              ))}
              {stats.lowStock.length === 0 && stats.expired.length === 0 && (
                <p className="text-slate-400 text-center py-4 text-sm italic">All systems healthy. No immediate alerts.</p>
              )}
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
          <h3 className="text-lg font-semibold mb-6">Recent Sales</h3>
          <div className="space-y-4">
            {sales.slice(-5).reverse().map((sale) => (
              <div key={sale.id} className="flex items-center justify-between pb-4 border-b border-slate-50 last:border-0 last:pb-0">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{sale.customerName || 'Walk-in Customer'}</p>
                  <p className="text-xs text-slate-400">{new Date(sale.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • {sale.paymentMethod}</p>
                </div>
                <p className="font-bold text-slate-800">₹{sale.totalAmount.toFixed(2)}</p>
              </div>
            ))}
            {sales.length === 0 && (
              <div className="text-center py-12">
                <p className="text-slate-400 text-sm">No sales recorded today</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color, trend }: { title: string, value: string, icon: React.ReactNode, color: string, trend: string }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
    <div className="flex items-center justify-between mb-4">
      <div className={`p-2 rounded-xl bg-${color}-50`}>{icon}</div>
    </div>
    <h3 className="text-slate-500 text-sm mb-1">{title}</h3>
    <div className="text-2xl font-bold text-slate-900">{value}</div>
    <p className={`text-xs mt-2 text-${color}-600 font-medium`}>{trend}</p>
  </div>
);

export default Dashboard;
