import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, Building2, CalendarCheck, Clock3, Download, FileCheck2, FileText, MapPin, QrCode, Search, ShieldCheck, UsersRound } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { applications, appointments, auditLogs, buildings, MockService, statusLogs, users } from '../services/mockDataService';
import { RequestStatus } from '../types';

interface OfficerDashboardProps { section?: 'dashboard' | 'manage' | 'appointments'; }
const today = new Date().toISOString().slice(0, 10);

const OfficerDashboard: React.FC<OfficerDashboardProps> = ({ section = 'dashboard' }) => {
  const [search, setSearch] = useState('');
  const [moo, setMoo] = useState('all');
  const kpi = useMemo(() => ({
    total: applications.length,
    pending: applications.filter(a => ![RequestStatus.APPROVED, RequestStatus.REJECTED].includes(a.latestStatus)).length,
    overdue: applications.filter(a => a.slaDueDate < today && ![RequestStatus.APPROVED, RequestStatus.REJECTED].includes(a.latestStatus)).length,
    todayAppointments: appointments.filter(a => a.appointmentDate === today).length,
    approved: applications.filter(a => a.latestStatus === RequestStatus.APPROVED).length
  }), []);
  const joined = applications.map(app => ({ ...app, building: buildings.find(b => b.buildingId === app.buildingId)! }));
  const filtered = joined.filter(row => {
    const text = `${row.trackingId} ${row.applicantName} ${row.building.landDeedNo}`.toLowerCase();
    return text.includes(search.toLowerCase()) && (moo === 'all' || String(row.building.moo) === moo);
  });
  const statusChart = Object.values(RequestStatus).map(status => ({ name: status, value: applications.filter(a => a.latestStatus === status).length })).filter(d => d.value > 0);
  const mooChart = Array.from({ length: 23 }, (_, i) => ({ name: `ม.${i + 1}`, value: applications.filter(a => buildings.find(b => b.buildingId === a.buildingId)?.moo === i + 1).length })).filter(d => d.value > 0);

  if (section === 'manage') return <ManageView filtered={filtered} search={search} setSearch={setSearch} moo={moo} setMoo={setMoo} />;
  if (section === 'appointments') return <AppointmentView />;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <Header title="Dashboard ผู้บริหาร" subtitle="ภาพรวมคำขอ งานค้าง งานเกิน SLA นัดวันนี้ และ Audit Trail สำหรับงานควบคุมอาคาร" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Kpi icon={<FileText />} label="คำขอทั้งหมด" value={kpi.total} color="bg-blue-900" />
        <Kpi icon={<Clock3 />} label="งานค้าง" value={kpi.pending} color="bg-amber-600" />
        <Kpi icon={<AlertTriangle />} label="เกิน SLA" value={kpi.overdue} color="bg-red-700" />
        <Kpi icon={<CalendarCheck />} label="นัดวันนี้" value={kpi.todayAppointments} color="bg-indigo-700" />
        <Kpi icon={<FileCheck2 />} label="อนุมัติแล้ว" value={kpi.approved} color="bg-emerald-700" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Charts: แยกตามสถานะคำขอ"><ResponsiveContainer width="100%" height={280}><PieChart><Pie data={statusChart} dataKey="value" nameKey="name" outerRadius={95} label>{statusChart.map((_, i) => <Cell key={i} fill={['#1e3a8a','#f59e0b','#ef4444','#2563eb','#7c3aed','#059669','#be123c'][i % 7]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></Panel>
        <Panel title="Charts: แยกตามหมู่บ้าน"><ResponsiveContainer width="100%" height={280}><BarChart data={mooChart}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="value" fill="#1e3a8a" radius={[8,8,0,0]} /></BarChart></ResponsiveContainer></Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_.8fr]">
        <Panel title="รายการคำขอล่าสุด"><RequestTable rows={joined.slice(0, 8)} /></Panel>
        <Panel title="Audit Trail ล่าสุด"><div className="space-y-3">{auditLogs.map(log => <div key={log.id} className="rounded-2xl bg-slate-50 p-3"><p className="font-bold text-slate-900">{log.action} • {log.target}</p><p className="text-sm text-slate-600">{log.actor} ({log.role})</p><p className="text-xs text-slate-500">{new Date(log.timestamp).toLocaleString('th-TH')} • {log.ipAddress} • {log.userAgent}</p></div>)}</div></Panel>
      </div>
    </main>
  );
};

const ManageView: React.FC<any> = ({ filtered, search, setSearch, moo, setMoo }) => (
  <main className="mx-auto max-w-7xl px-4 py-8"><Header title="ทะเบียนอาคารและคำขออนุญาต" subtitle="ค้นหาเลขโฉนด / Tracking ID, Filter ตามหมู่ 1-23 และ Google Map Preview" />
    <div className="mb-5 grid gap-3 md:grid-cols-[1fr_180px_180px]"><div className="relative"><Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" /><input value={search} onChange={e => setSearch(e.target.value)} className="w-full rounded-2xl border border-slate-300 py-3 pl-12 pr-4" placeholder="ค้นหา Tracking ID, ชื่อผู้ยื่น, เลขโฉนด" /></div><select value={moo} onChange={e => setMoo(e.target.value)} className="rounded-2xl border border-slate-300 px-4"><option value="all">ทุกหมู่</option>{Array.from({ length: 23 }, (_, i) => <option key={i+1} value={i+1}>หมู่ {i+1}</option>)}</select><button className="rounded-2xl bg-blue-900 px-4 py-3 font-bold text-white">+ รับคำขอ</button></div>
    <Panel title="building_registry + applications"><RequestTable rows={filtered} /></Panel>
    <div className="mt-6 grid gap-6 lg:grid-cols-3"><Panel title="แบบจำลองฐานข้อมูล"><ul className="list-disc space-y-1 pl-5 text-sm text-slate-700"><li>users</li><li>building_registry</li><li>applications</li><li>status_logs</li><li>appointments</li><li>audit_logs</li></ul></Panel><Panel title="PDF ราชการ"><div className="space-y-3 text-sm"><p>หัวเอกสาร โลโก้หน่วยงาน เลขหนังสือ วันที่ออก รายละเอียด Tracking ID ผู้ยื่น สถานที่ วันนัด เจ้าหน้าที่ ลายมือชื่อ และ QR Code</p><button className="rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white"><Download className="mr-2 inline h-4 w-4" />ดาวน์โหลด PDF ตัวอย่าง</button></div></Panel><Panel title="QR Tracking"><div className="rounded-2xl bg-slate-50 p-4 text-center"><QrCode className="mx-auto h-20 w-20 text-blue-950" /><p className="mt-2 break-all text-xs text-slate-500">https://domain.go.th/track?tid=BP-2569-0001</p></div></Panel></div>
  </main>
);

const AppointmentView: React.FC = () => (
  <main className="mx-auto max-w-7xl px-4 py-8"><Header title="ระบบนัดตรวจ/รับรองสิ่งปลูกสร้าง" subtitle="Calendar View, ป้องกันนัดซ้ำเจ้าหน้าที่, แจ้งเตือนรายการนัดวันนี้ และ Filter ตามเจ้าหน้าที่" />
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]"><Panel title="Calendar / Appointment List"><div className="grid gap-3">{appointments.map(item => <div key={item.appointmentId} className="grid gap-3 rounded-2xl border border-slate-200 p-4 md:grid-cols-[140px_1fr_160px]"><div className="font-bold text-blue-950">{item.appointmentDate}<br/><span className="text-slate-600">{item.appointmentTime}</span></div><div><p className="font-semibold">{item.trackingId} • {item.location}</p><p className="text-sm text-slate-600">เจ้าหน้าที่ผู้ตรวจ: {item.inspector}</p><p className="text-xs text-slate-500">{item.note}</p></div><span className="h-fit rounded-full bg-blue-50 px-3 py-1 text-center text-sm font-bold text-blue-900">{item.status}</span></div>)}</div></Panel><Panel title="รายการนัดวันนี้"><div className="space-y-3">{appointments.filter(a => a.appointmentDate === today).map(item => <div key={item.appointmentId} className="rounded-2xl bg-yellow-50 p-4"><p className="font-bold text-yellow-900">{item.appointmentTime} • {item.trackingId}</p><p className="text-sm text-slate-700">{item.inspector}</p></div>)}</div></Panel></div>
  </main>
);

const RequestTable: React.FC<{ rows: any[] }> = ({ rows }) => <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-slate-100 text-slate-700"><tr><th className="p-3">Tracking ID</th><th className="p-3">อาคาร/เลขโฉนด</th><th className="p-3">ผู้ยื่น</th><th className="p-3">ประเภทคำขอ</th><th className="p-3">ผู้รับผิดชอบ</th><th className="p-3">สถานะ</th></tr></thead><tbody>{rows.map(row => <tr key={row.trackingId} className="border-b border-slate-100"><td className="p-3 font-bold text-blue-900">{row.trackingId}</td><td className="p-3"><div className="font-semibold">{row.building.buildingName}</div><div className="text-xs text-slate-500"><MapPin className="mr-1 inline h-3 w-3" />ม.{row.building.moo} โฉนด {row.building.landDeedNo}</div></td><td className="p-3">{row.applicantName}<br/><span className="text-xs text-slate-500">{row.applicantPhone}</span></td><td className="p-3">{row.requestType}</td><td className="p-3">{row.responsibleOfficer}</td><td className="p-3"><StatusBadge status={row.latestStatus} size="sm" /></td></tr>)}</tbody></table></div>;
const Header: React.FC<{ title: string; subtitle: string }> = ({ title, subtitle }) => <div className="mb-6"><p className="font-semibold text-blue-800">ระบบควบคุมอาคาร อปท. ตำบลเหนือเมือง</p><h1 className="text-3xl font-extrabold text-slate-950">{title}</h1><p className="mt-2 text-slate-600">{subtitle}</p></div>;
const Panel: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="mb-4 text-lg font-bold text-slate-950">{title}</h2>{children}</section>;
const Kpi: React.FC<{ icon: React.ReactNode; label: string; value: number; color: string }> = ({ icon, label, value, color }) => <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><div className={`mb-4 inline-flex rounded-2xl p-3 text-white ${color}`}>{React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: 'h-6 w-6' })}</div><p className="text-sm text-slate-500">{label}</p><p className="text-3xl font-extrabold text-slate-950">{value}</p></div>;

export default OfficerDashboard;
