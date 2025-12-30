
import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  ReceiptIndianRupee, 
  Users, 
  FileBarChart, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Plus,
  AlertCircle,
  Stethoscope
} from 'lucide-react';
import { UserRole, Medicine, Sale, Supplier } from './types';
import { INITIAL_MEDICINES, INITIAL_SUPPLIERS, STORE_CONFIG } from './constants';

// Pages
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Billing from './pages/Billing';
import Suppliers from './pages/Suppliers';
import Reports from './pages/Reports';

const App: React.FC = () => {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [medicines, setMedicines] = useState<Medicine[]>(INITIAL_MEDICINES);
  const [sales, setSales] = useState<Sale[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  // Persistence (Simulated)
  useEffect(() => {
    const savedRole = localStorage.getItem('pharmix_role');
    if (savedRole) setUserRole(savedRole as UserRole);
  }, []);

  const handleLogin = (role: UserRole) => {
    setUserRole(role);
    localStorage.setItem('pharmix_role', role);
  };

  const handleLogout = () => {
    setUserRole(null);
    localStorage.removeItem('pharmix_role');
  };

  if (!userRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 space-y-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center p-3 bg-blue-100 rounded-xl mb-4">
              <Stethoscope className="w-10 h-10 text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900">Pharmix</h1>
            <p className="text-slate-500 mt-2">Medical Store Inventory System</p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => handleLogin(UserRole.ADMIN)}
              className="w-full py-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition flex items-center justify-center space-x-2 shadow-lg shadow-blue-200"
            >
              <Settings className="w-5 h-5" />
              <span>Login as Admin</span>
            </button>
            <button
              onClick={() => handleLogin(UserRole.STAFF)}
              className="w-full py-4 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition flex items-center justify-center space-x-2"
            >
              <Users className="w-5 h-5" />
              <span>Login as Staff</span>
            </button>
          </div>
          <p className="text-xs text-center text-slate-400">
            Compliant with Indian Drugs & Cosmetics Act & GST
          </p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 flex">
        {/* Sidebar */}
        <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} transition-all duration-300 bg-white border-r border-slate-200 fixed h-full z-40 no-print`}>
          <div className="h-full flex flex-col p-4">
            <div className="flex items-center justify-between mb-8 px-2">
              {isSidebarOpen && (
                <div className="flex items-center space-x-2">
                  <Stethoscope className="w-8 h-8 text-blue-600" />
                  <span className="font-bold text-xl">Pharmix</span>
                </div>
              )}
              <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-slate-100 rounded">
                <Menu className="w-6 h-6 text-slate-500" />
              </button>
            </div>

            <nav className="flex-1 space-y-1">
              <SidebarLink to="/" icon={<LayoutDashboard />} label="Dashboard" isOpen={isSidebarOpen} />
              <SidebarLink to="/inventory" icon={<Package />} label="Inventory" isOpen={isSidebarOpen} />
              <SidebarLink to="/billing" icon={<ReceiptIndianRupee />} label="Billing & Sales" isOpen={isSidebarOpen} />
              <SidebarLink to="/suppliers" icon={<Users />} label="Suppliers" isOpen={isSidebarOpen} />
              {userRole === UserRole.ADMIN && (
                <SidebarLink to="/reports" icon={<FileBarChart />} label="Reports" isOpen={isSidebarOpen} />
              )}
            </nav>

            <div className="pt-4 border-t border-slate-100">
              <div className={`flex items-center space-x-3 mb-4 px-2 ${!isSidebarOpen && 'justify-center'}`}>
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">
                  {userRole[0]}
                </div>
                {isSidebarOpen && (
                  <div>
                    <p className="text-sm font-semibold">{userRole}</p>
                    <p className="text-xs text-slate-500">Active Session</p>
                  </div>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
              >
                <LogOut className="w-5 h-5" />
                {isSidebarOpen && <span>Logout</span>}
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className={`${isSidebarOpen ? 'ml-64' : 'ml-20'} flex-1 transition-all duration-300 min-h-screen pb-12`}>
          <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8 sticky top-0 z-30 no-print">
            <h2 className="text-lg font-semibold text-slate-700">
              {STORE_CONFIG.name}
            </h2>
            <div className="flex items-center space-x-4">
              <div className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-medium border border-amber-100">
                GSTIN: {STORE_CONFIG.gstin}
              </div>
            </div>
          </header>

          <div className="p-8">
            <Routes>
              <Route path="/" element={<Dashboard medicines={medicines} sales={sales} />} />
              <Route path="/inventory" element={<Inventory medicines={medicines} setMedicines={setMedicines} userRole={userRole} />} />
              <Route path="/billing" element={<Billing medicines={medicines} setMedicines={setMedicines} sales={sales} setSales={setSales} />} />
              <Route path="/suppliers" element={<Suppliers suppliers={suppliers} setSuppliers={setSuppliers} userRole={userRole} />} />
              {userRole === UserRole.ADMIN && (
                <Route path="/reports" element={<Reports medicines={medicines} sales={sales} />} />
              )}
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
};

const SidebarLink = ({ to, icon, label, isOpen }: { to: string, icon: React.ReactNode, label: string, isOpen: boolean }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      className={`flex items-center space-x-3 px-3 py-3 rounded-xl transition ${
        isActive 
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' 
          : 'text-slate-600 hover:bg-slate-100'
      } ${!isOpen && 'justify-center'}`}
    >
      <span className="shrink-0">{React.cloneElement(icon as React.ReactElement, { className: 'w-5 h-5' })}</span>
      {isOpen && <span className="font-medium">{label}</span>}
    </Link>
  );
};

export default App;
