import React, { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, ClipboardList, MapPin, QrCode, Search, UserRound } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { applications, appointments, buildings, statusLogs } from '../services/mockDataService';

const PublicTracking: React.FC = () => {
  const params = new URLSearchParams(window.location.hash.split('?')[1] || '');
  const [query, setQuery] = useState(params.get('tid') || applications[0].trackingId);
  const application = useMemo(() => applications.find(app => app.trackingId.toLowerCase() === query.trim().toLowerCase()), [query]);
  const building = application ? buildings.find(b => b.buildingId === application.buildingId) : undefined;
  const logs = application ? statusLogs.filter(log => log.trackingId === application.trackingId).sort((a, b) => b.timestamp.localeCompare(a.timestamp)) : [];
  const appAppointments = application ? appointments.filter(a => a.trackingId === application.trackingId) : [];
  const qrUrl = `https://domain.go.th/track?tid=${application?.trackingId || query}`;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <section className="mb-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-800">Public Tracking Page</p>
            <h1 className="text-3xl font-extrabold text-slate-900">ตรวจสอบสถานะคำขออนุญาตก่อสร้าง</h1>
            <p className="mt-2 text-slate-600">ไม่ต้อง Login รองรับมือถือและ QR Code รูปแบบ https://domain.go.th/track?tid=BP-2569-0001</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-center"><QrCode className="mx-auto h-12 w-12 text-blue-900" /><p className="mt-1 max-w-52 break-all text-xs text-slate-500">{qrUrl}</p></div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1"><Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" /><input value={query} onChange={e => setQuery(e.target.value)} className="w-full rounded-2xl border border-slate-300 py-3 pl-12 pr-4 text-lg font-semibold uppercase" placeholder="BP-2569-0001" /></div>
          <button className="rounded-2xl bg-blue-900 px-6 py-3 font-bold text-white">ค้นหา</button>
        </div>
      </section>

      {!application ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center text-amber-900">ไม่พบข้อมูล Tracking ID กรุณาตรวจสอบเลขอีกครั้ง</div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div><p className="text-sm text-slate-500">Tracking ID</p><h2 className="text-3xl font-extrabold text-blue-950">{application.trackingId}</h2></div>
              <StatusBadge status={application.latestStatus} size="lg" />
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Info icon={<ClipboardList />} label="ประเภทคำขอ" value={application.requestType} />
              <Info icon={<UserRound />} label="ผู้ยื่น" value={`${application.applicantName} / ${application.applicantPhone}`} />
              <Info icon={<MapPin />} label="สถานที่อาคาร" value={`${building?.houseNo} หมู่ ${building?.moo} ต.${building?.subDistrict} อ.${building?.district} จ.${building?.province}`} />
              <Info icon={<CalendarDays />} label="วันที่รับคำขอ" value={application.receivedDate} />
            </div>

            <h3 className="mt-8 text-xl font-bold">Timeline การดำเนินงาน</h3>
            <div className="mt-4 space-y-4">
              {logs.map((log, idx) => (
                <div key={`${log.trackingId}-${log.timestamp}`} className="flex gap-4">
                  <div className="flex flex-col items-center"><div className="rounded-full bg-blue-900 p-2 text-white"><CheckCircle2 className="h-4 w-4" /></div>{idx < logs.length - 1 && <div className="h-full w-px bg-slate-200" />}</div>
                  <div className="pb-4"><StatusBadge status={log.status} size="sm" /><p className="mt-2 font-semibold text-slate-900">{log.detail}</p><p className="text-sm text-slate-500">{new Date(log.timestamp).toLocaleString('th-TH')} • {log.actor}</p></div>
                </div>
              ))}
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><h3 className="mb-4 text-lg font-bold">วันนัดตรวจ</h3>{appAppointments.length ? appAppointments.map(item => <div key={item.appointmentId} className="mb-3 rounded-2xl bg-blue-50 p-4"><p className="font-bold text-blue-950">{item.appointmentDate} เวลา {item.appointmentTime}</p><p className="text-sm text-slate-700">{item.location}</p><p className="text-sm text-slate-500">เจ้าหน้าที่: {item.inspector}</p></div>) : <p className="text-slate-500">ยังไม่มีรายการนัดตรวจ</p>}</div>
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><h3 className="mb-2 text-lg font-bold">Google Map Preview</h3><div className="rounded-2xl bg-slate-100 p-4 text-sm text-slate-600">พิกัด {building?.latitude}, {building?.longitude}<button onClick={() => window.open(`https://www.google.com/maps?q=${building?.latitude},${building?.longitude}`, '_blank')} className="mt-3 w-full rounded-xl bg-slate-900 py-2 font-semibold text-white">เปิดแผนที่</button></div></div>
          </aside>
        </div>
      )}
    </main>
  );
};

const Info: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => <div className="rounded-2xl border border-slate-200 p-4"><div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-800">{React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: 'h-4 w-4' })}{label}</div><p className="font-semibold text-slate-900">{value}</p></div>;

export default PublicTracking;
