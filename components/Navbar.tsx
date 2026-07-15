import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, CalendarCheck, FileText, LayoutDashboard, LogOut, QrCode, Settings, Shield } from 'lucide-react';
import { UserRole } from '../types';

interface NavbarProps {
  role: UserRole | null;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ role, onLogout }) => {
  const navigate = useNavigate();
  if (!role) return null;

  return (
    <header className="sticky top-0 z-50 border-b border-blue-900 bg-blue-950 text-white shadow-lg">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <button onClick={() => navigate(role === 'public' ? '/track' : '/dashboard')} className="flex items-center gap-3 text-left">
          <div className="rounded-xl bg-yellow-400 p-2 text-blue-950"><Building2 className="h-6 w-6" /></div>
          <div>
            <p className="text-sm text-blue-100">องค์กรปกครองส่วนท้องถิ่น</p>
            <h1 className="text-lg font-bold">ระบบควบคุมอาคารและติดตามคำขอ</h1>
          </div>
        </button>

        {role !== 'public' && (
          <nav className="flex flex-wrap gap-2 text-sm">
            <Link className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-blue-900" to="/dashboard"><LayoutDashboard className="h-4 w-4" />Dashboard</Link>
            <Link className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-blue-900" to="/manage"><FileText className="h-4 w-4" />ทะเบียน/คำขอ</Link>
            <Link className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-blue-900" to="/appointments"><CalendarCheck className="h-4 w-4" />นัดตรวจ</Link>
            <Link className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-blue-900" to="/settings"><Settings className="h-4 w-4" />ผู้ใช้/ตั้งค่า</Link>
          </nav>
        )}

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-900 px-3 py-1 text-xs"><Shield className="h-3 w-3" />{role === 'public' ? 'ประชาชน' : role.toUpperCase()}</span>
          {role !== 'public' && <Link className="rounded-lg bg-yellow-400 px-3 py-2 text-sm font-semibold text-blue-950" to="/track"><QrCode className="mr-1 inline h-4 w-4" />Public Track</Link>}
          <button onClick={onLogout} className="rounded-lg border border-blue-700 px-3 py-2 text-sm hover:bg-blue-900"><LogOut className="mr-1 inline h-4 w-4" />ออก</button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
