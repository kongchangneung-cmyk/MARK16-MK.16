import { Application, Appointment, AuditLog, BuildingRegistry, ConstructionRequest, KPIStats, RequestCategory, RequestStatus, StatusLog, SystemUser } from '../types';

const thaiYear = new Date().getFullYear() + 543;
const pad = (n: number, len = 4) => String(n).padStart(len, '0');
const today = new Date().toISOString().slice(0, 10);
const addDays = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const owners = ['นายสมชาย ใจดี', 'นางสาวกานดา สุขใจ', 'บริษัท ร้อยเอ็ดพัฒนา จำกัด', 'ห้างหุ้นส่วนจำกัด เหนือเมืองก่อสร้าง', 'นายวิชัย มั่นคง', 'นางมานี เจริญ'];
const officers = ['นายประสิทธิ์ เจ้าพนักงานท้องถิ่น', 'นางสาวอรทัย นายช่างโยธา', 'นายกิตติ วิศวกรโยธา', 'นางสาวลลิตา เจ้าหน้าที่ธุรการ'];
const buildingTypes = ['บ้านพักอาศัย', 'อาคารพาณิชย์', 'อาคารสาธารณะ', 'คลังสินค้า', 'ป้ายโฆษณา', 'อาคารควบคุมการใช้'];
const requestTypes = Object.values(RequestCategory);
const statuses = [RequestStatus.RECEIVED, RequestStatus.DOCUMENT_REVIEW, RequestStatus.INCOMPLETE, RequestStatus.IN_PROGRESS, RequestStatus.SUBMITTED, RequestStatus.APPROVED, RequestStatus.REJECTED];

export const buildings: BuildingRegistry[] = Array.from({ length: 23 }, (_, i) => {
  const moo = i + 1;
  return {
    buildingId: `B-${pad(moo)}`,
    buildingName: `อาคารตัวอย่างหมู่ ${moo}`,
    buildingType: buildingTypes[i % buildingTypes.length],
    houseNo: `${10 + moo}/${moo}`,
    moo,
    road: moo % 3 === 0 ? 'ถนนร้อยเอ็ด-โพนทอง' : moo % 3 === 1 ? 'ถนนชุมชนเหนือเมือง' : '-',
    subDistrict: 'เหนือเมือง',
    district: 'เมืองร้อยเอ็ด',
    province: 'ร้อยเอ็ด',
    landDeedNo: `${45000 + moo}`,
    latitude: (16.0538 + (moo - 12) * 0.002).toFixed(6),
    longitude: (103.6525 + (moo % 7 - 3) * 0.0025).toFixed(6),
    ownerName: owners[i % owners.length],
    note: 'ข้อมูลตัวอย่างสำหรับทดสอบระบบทะเบียนอาคาร อปท.'
  };
});

export const applications: Application[] = buildings.slice(0, 18).map((building, i) => ({
  trackingId: `BP-${thaiYear}-${pad(i + 1)}`,
  buildingId: building.buildingId,
  requestType: requestTypes[i % requestTypes.length],
  receivedDate: addDays(-30 + i),
  applicantName: building.ownerName,
  applicantPhone: `08${(20000000 + i * 34567).toString().slice(0, 8)}`,
  latestStatus: statuses[i % statuses.length],
  responsibleOfficer: officers[i % officers.length],
  createdAt: `${addDays(-30 + i)}T09:00:00+07:00`,
  updatedAt: `${addDays(-20 + i)}T14:30:00+07:00`,
  slaDueDate: addDays(-5 + i)
}));

export const statusLogs: StatusLog[] = applications.flatMap((app, i) => {
  const base: StatusLog[] = [
    { trackingId: app.trackingId, status: RequestStatus.RECEIVED, detail: 'รับคำขอและออกเลข Tracking ID อัตโนมัติ', actor: 'ระบบงานสารบรรณ', timestamp: app.createdAt, ipAddress: '10.10.1.21', userAgent: 'Chrome / Windows' },
    { trackingId: app.trackingId, status: RequestStatus.DOCUMENT_REVIEW, detail: 'ตรวจสอบเอกสารประกอบคำขอและแบบแปลน', actor: app.responsibleOfficer, timestamp: `${addDays(-28 + i)}T10:15:00+07:00`, ipAddress: '10.10.1.34', userAgent: 'Edge / Windows' }
  ];
  if (app.latestStatus !== RequestStatus.DOCUMENT_REVIEW && app.latestStatus !== RequestStatus.RECEIVED) {
    base.push({ trackingId: app.trackingId, status: app.latestStatus, detail: app.latestStatus === RequestStatus.INCOMPLETE ? 'แจ้งผู้ยื่นนำเอกสารเพิ่มเติม' : 'บันทึกความเห็น/ผลการพิจารณาล่าสุด', actor: app.responsibleOfficer, timestamp: app.updatedAt, ipAddress: '10.10.1.34', userAgent: 'Edge / Windows' });
  }
  return base;
});

export const appointments: Appointment[] = applications.slice(0, 10).map((app, i) => ({
  appointmentId: `AP-${pad(i + 1)}`,
  trackingId: app.trackingId,
  appointmentDate: i < 3 ? today : addDays(i - 2),
  appointmentTime: `${String(9 + (i % 6)).padStart(2, '0')}:00`,
  location: `สถานที่ก่อสร้าง ${buildings.find(b => b.buildingId === app.buildingId)?.houseNo} หมู่ ${buildings.find(b => b.buildingId === app.buildingId)?.moo} ต.เหนือเมือง`,
  inspector: officers[(i + 1) % officers.length],
  status: i === 4 ? 'เลื่อนนัด' : i === 7 ? 'เสร็จสิ้น' : 'นัดแล้ว',
  note: 'นำแบบแปลนและเอกสารสิทธิ์ที่ดินมาแสดงในวันตรวจ'
}));

export const users: SystemUser[] = [
  { id: 'U-001', name: 'ผู้ดูแลระบบกลาง', role: 'admin', department: 'สำนักปลัด', lastLogin: `${today}T08:15:00+07:00`, active: true },
  { id: 'U-002', name: 'นายประสิทธิ์ เจ้าพนักงานท้องถิ่น', role: 'officer', department: 'กองช่าง', lastLogin: `${today}T09:10:00+07:00`, active: true },
  { id: 'U-003', name: 'หัวหน้าฝ่ายแบบแผน', role: 'approver', department: 'กองช่าง', lastLogin: `${today}T10:05:00+07:00`, active: true }
];

export const auditLogs: AuditLog[] = [
  { id: 'AL-001', actor: 'ผู้ดูแลระบบกลาง', role: 'admin', action: 'LOGIN', target: 'ระบบควบคุมอาคาร', timestamp: `${today}T08:15:00+07:00`, ipAddress: '10.10.1.10', userAgent: 'Chrome / Windows' },
  { id: 'AL-002', actor: 'นายประสิทธิ์ เจ้าพนักงานท้องถิ่น', role: 'officer', action: 'UPDATE_STATUS', target: applications[0].trackingId, timestamp: `${today}T09:42:00+07:00`, ipAddress: '10.10.1.34', userAgent: 'Edge / Windows' },
  { id: 'AL-003', actor: 'หัวหน้าฝ่ายแบบแผน', role: 'approver', action: 'APPROVE_APPLICATION', target: applications[5].trackingId, timestamp: `${today}T10:20:00+07:00`, ipAddress: '10.10.1.52', userAgent: 'Safari / iPad' }
];

const toConstructionRequest = (app: Application): ConstructionRequest => {
  const building = buildings.find(b => b.buildingId === app.buildingId)!;
  return {
    id: app.trackingId,
    category: app.requestType,
    applicantType: 'บุคคลธรรมดา',
    applicantName: app.applicantName,
    applicantPhone: app.applicantPhone,
    identificationNumber: '3-4599-00000-00-0',
    applicantAddressNo: building.houseNo,
    applicantAddressMoo: String(building.moo),
    applicantAddressSubDistrict: 'เหนือเมือง',
    applicantAddressDistrict: 'เมืองร้อยเอ็ด',
    applicantAddressProvince: 'ร้อยเอ็ด',
    projectType: building.buildingType,
    budget: 1500000 + building.moo * 85000,
    landDeedNo: building.landDeedNo,
    locationMoo: String(building.moo),
    locationSubDistrict: 'เหนือเมือง',
    locationDistrict: 'เมืองร้อยเอ็ด',
    locationProvince: 'ร้อยเอ็ด',
    latitude: building.latitude,
    longitude: building.longitude,
    location: `${building.houseNo} หมู่ ${building.moo} ต.เหนือเมือง อ.เมืองร้อยเอ็ด จ.ร้อยเอ็ด`,
    submissionDate: app.receivedDate,
    status: app.latestStatus,
    timeline: statusLogs.filter(l => l.trackingId === app.trackingId).map(l => ({ date: l.timestamp.slice(0, 10), status: l.status, description: l.detail, actor: l.actor })).reverse()
  };
};

export const MockService = {
  getGovernmentData: async () => ({ buildings, applications, statusLogs, appointments, users, auditLogs }),
  getAllRequests: async (): Promise<ConstructionRequest[]> => applications.map(toConstructionRequest),
  getRequestById: async (id: string): Promise<ConstructionRequest | undefined> => applications.map(toConstructionRequest).find(r => r.id.toLowerCase() === id.toLowerCase()),
  getKPIs: async (): Promise<KPIStats> => ({
    total: applications.length,
    pending: applications.filter(a => ![RequestStatus.APPROVED, RequestStatus.REJECTED].includes(a.latestStatus)).length,
    approved: applications.filter(a => a.latestStatus === RequestStatus.APPROVED).length,
    issued: applications.filter(a => a.latestStatus === RequestStatus.APPROVED).length,
    overdue: applications.filter(a => a.slaDueDate < today && ![RequestStatus.APPROVED, RequestStatus.REJECTED].includes(a.latestStatus)).length,
    todayAppointments: appointments.filter(a => a.appointmentDate === today && a.status === 'นัดแล้ว').length
  }),
  updateRequest: async (_id?: string, _updates?: Partial<ConstructionRequest>) => true,
  createRequest: async (_request?: Partial<ConstructionRequest>) => toConstructionRequest(applications[0]),
  resetDatabase: async () => undefined
};
