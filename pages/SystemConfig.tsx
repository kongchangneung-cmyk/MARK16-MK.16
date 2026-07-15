import React from 'react';
import { Database, KeyRound, ShieldCheck, SlidersHorizontal, UsersRound } from 'lucide-react';
import { auditLogs, users } from '../services/mockDataService';

const SystemConfig: React.FC = () => (
  <main className="mx-auto max-w-7xl px-4 py-8">
    <div className="mb-6"><p className="font-semibold text-blue-800">Admin / Settings</p><h1 className="text-3xl font-extrabold text-slate-950">จัดการผู้ใช้งาน ความปลอดภัย และ Audit Logs</h1><p className="mt-2 text-slate-600">รองรับ Login Authentication, Role-based Access Control, Session Timeout, การล็อก Tracking ID และบันทึก IP/User Agent</p></div>
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><UsersRound className="h-5 w-5 text-blue-900" />users</h2>
        <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-slate-100"><tr><th className="p-3">User ID</th><th className="p-3">ชื่อ</th><th className="p-3">Role</th><th className="p-3">หน่วยงาน</th><th className="p-3">เข้าสู่ระบบล่าสุด</th><th className="p-3">สถานะ</th></tr></thead><tbody>{users.map(user => <tr key={user.id} className="border-b border-slate-100"><td className="p-3 font-bold text-blue-900">{user.id}</td><td className="p-3">{user.name}</td><td className="p-3"><span className="rounded-full bg-blue-50 px-3 py-1 font-bold text-blue-900">{user.role}</span></td><td className="p-3">{user.department}</td><td className="p-3">{new Date(user.lastLogin).toLocaleString('th-TH')}</td><td className="p-3 text-emerald-700">ใช้งาน</td></tr>)}</tbody></table></div>
      </section>
      <aside className="space-y-6">
        <Card icon={<ShieldCheck />} title="RBAC" text="Admin ดูทุกส่วนและ Audit Logs, Officer รับคำขอ/นัดตรวจ/ออกใบนัด, Approver ตรวจสอบและอนุมัติ/ไม่อนุมัติ" />
        <Card icon={<KeyRound />} title="Session Timeout" text="ตั้งค่า Timeout ตัวอย่าง 30 นาที พร้อมนโยบายรหัสผ่านและสิทธิ์แก้ไขข้อมูลตามบทบาท" />
        <Card icon={<Database />} title="Relational Database" text="ตารางหลัก users, building_registry, applications, status_logs, appointments, audit_logs" />
        <Card icon={<SlidersHorizontal />} title="ตั้งค่าหน่วยงาน" text="ชื่อหน่วยงาน โลโก้ เลขหนังสือ รูปแบบ PDF และโดเมนสำหรับ QR Code" />
      </aside>
    </div>
    <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="mb-4 text-lg font-bold">audit_logs</h2><div className="grid gap-3">{auditLogs.map(log => <div key={log.id} className="rounded-2xl bg-slate-50 p-4"><p className="font-bold text-slate-900">{log.id} • {log.action} • {log.target}</p><p className="text-sm text-slate-600">{log.actor} ({log.role}) • {new Date(log.timestamp).toLocaleString('th-TH')}</p><p className="text-xs text-slate-500">IP {log.ipAddress} / {log.userAgent}</p></div>)}</div></section>
  </main>
);

const Card: React.FC<{ icon: React.ReactNode; title: string; text: string }> = ({ icon, title, text }) => <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><div className="mb-3 inline-flex rounded-2xl bg-blue-50 p-3 text-blue-900">{React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: 'h-6 w-6' })}</div><h3 className="font-bold text-slate-950">{title}</h3><p className="mt-1 text-sm text-slate-600">{text}</p></div>;

export default SystemConfig;
