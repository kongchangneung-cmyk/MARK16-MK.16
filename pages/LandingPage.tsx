import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, CheckCircle2, ClipboardCheck, LockKeyhole, QrCode, ShieldCheck, UserRound } from 'lucide-react';
import { UserRole } from '../types';

interface LandingPageProps {
  onRoleSelect: (role: UserRole) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onRoleSelect }) => {
  const navigate = useNavigate();
  const [loginRole, setLoginRole] = useState<Exclude<UserRole, 'public'> | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const publicTrack = () => {
    onRoleSelect('public');
    navigate('/track');
  };

  const login = (event: React.FormEvent) => {
    event.preventDefault();
    if (password !== 'admin') {
      setError('รหัสผ่านตัวอย่างคือ admin');
      return;
    }
    onRoleSelect(loginRole || 'officer');
    navigate('/dashboard');
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-slate-950 px-4 py-10 text-white">
      <section className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.1fr_.9fr]">
        <div>
          <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-yellow-300/40 bg-white/10 px-4 py-2 text-sm text-yellow-100 backdrop-blur">
            <Building2 className="h-5 w-5" /> ระบบราชการไทยสำหรับงานควบคุมอาคาร อปท.
          </div>
          <h1 className="text-4xl font-extrabold leading-tight md:text-6xl">Building Permit & Registry Tracking</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-blue-100">ระบบ Web Application ภาษาไทยสำหรับทะเบียนอาคาร คำขออนุญาตก่อสร้าง นัดตรวจ รับรองสิ่งปลูกสร้าง PDF ราชการ QR Code และ Audit Trail ตามแนวทาง พ.ร.บ.ควบคุมอาคาร พ.ศ. 2522 และงานสารบรรณราชการ</p>
          <div className="mt-8 grid gap-3 text-blue-50 sm:grid-cols-2">
            {['Tracking ID รูปแบบ BP-YYYY-XXXX ห้ามแก้ไข', 'ทะเบียนอาคาร หมู่ 1-23 ตำบลเหนือเมือง', 'Timeline/Audit Trail บันทึก IP และ User Agent', 'PDF ใบนัดพร้อม QR Code สำหรับประชาชน'].map(item => (
              <div key={item} className="flex items-start gap-2 rounded-xl bg-white/10 p-3"><CheckCircle2 className="mt-1 h-5 w-5 flex-none text-yellow-300" /><span>{item}</span></div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur">
          <button onClick={publicTrack} className="mb-4 w-full rounded-2xl bg-yellow-400 p-5 text-left text-blue-950 shadow-lg transition hover:bg-yellow-300">
            <div className="flex items-center gap-4"><QrCode className="h-10 w-10" /><div><h2 className="text-xl font-bold">ประชาชนตรวจสอบสถานะ</h2><p>ค้นหาด้วย Tracking ID หรือสแกน QR Code</p></div></div>
          </button>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { role: 'admin' as const, label: 'Admin', icon: ShieldCheck },
              { role: 'officer' as const, label: 'Officer', icon: ClipboardCheck },
              { role: 'approver' as const, label: 'Approver', icon: UserRound }
            ].map(({ role, label, icon: Icon }) => (
              <button key={role} onClick={() => { setLoginRole(role); setError(''); }} className="rounded-2xl border border-white/20 bg-blue-950/60 p-4 text-center hover:bg-blue-800">
                <Icon className="mx-auto mb-2 h-8 w-8 text-yellow-300" /><span className="font-semibold">{label}</span>
              </button>
            ))}
          </div>
          {loginRole && (
            <form onSubmit={login} className="mt-5 rounded-2xl bg-white p-5 text-slate-900">
              <h3 className="mb-3 flex items-center gap-2 text-lg font-bold"><LockKeyhole className="h-5 w-5 text-blue-800" />เข้าสู่ระบบ: {loginRole}</h3>
              <input value={password} onChange={e => setPassword(e.target.value)} type="password" className="w-full rounded-xl border border-slate-300 px-4 py-3" placeholder="รหัสผ่านตัวอย่าง: admin" />
              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
              <button className="mt-4 w-full rounded-xl bg-blue-900 py-3 font-bold text-white hover:bg-blue-800">เข้าสู่ Dashboard</button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
};

export default LandingPage;
