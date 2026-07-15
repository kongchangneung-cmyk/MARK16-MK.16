export enum RequestStatus {
  RECEIVED = 'รับคำขอ',
  DOCUMENT_REVIEW = 'ตรวจสอบเอกสาร',
  INCOMPLETE = 'เอกสารไม่ครบ',
  IN_PROGRESS = 'อยู่ระหว่างพิจารณา',
  SUBMITTED = 'เสนออนุมัติ',
  APPROVED = 'อนุมัติแล้ว',
  REJECTED = 'ไม่อนุมัติ',
  PENDING = 'รอตรวจสอบ'
}

export enum ApplicantType {
  PERSON = 'บุคคลธรรมดา',
  JURISTIC = 'นิติบุคคล'
}

export enum RequestCategory {
  OR1_PERMIT = 'ขออนุญาตก่อสร้าง (อ.1)',
  CHANGE_USE = 'ขอเปลี่ยนการใช้อาคาร',
  CIVIL_CHECK = 'แจ้งการก่อสร้าง/ตรวจสอบเชิงรุก',
  ROR1_INSPECTION = 'ตรวจสอบสภาพอาคาร (ร.1)',
  SECTION_32 = 'อาคารควบคุมการใช้ (ม.32)',
  CERTIFICATE = 'รับรองสิ่งปลูกสร้าง'
}

export type UserRole = 'public' | 'admin' | 'officer' | 'approver';

export interface BuildingRegistry {
  buildingId: string;
  buildingName: string;
  buildingType: string;
  houseNo: string;
  moo: number;
  road: string;
  subDistrict: 'เหนือเมือง';
  district: 'เมืองร้อยเอ็ด';
  province: 'ร้อยเอ็ด';
  landDeedNo: string;
  latitude: string;
  longitude: string;
  ownerName: string;
  note?: string;
}

export interface Application {
  trackingId: string;
  buildingId: string;
  requestType: string;
  receivedDate: string;
  applicantName: string;
  applicantPhone: string;
  latestStatus: RequestStatus;
  responsibleOfficer: string;
  createdAt: string;
  updatedAt: string;
  slaDueDate: string;
}

export interface StatusLog {
  trackingId: string;
  status: RequestStatus;
  detail: string;
  actor: string;
  timestamp: string;
  ipAddress: string;
  userAgent: string;
}

export type AppointmentStatus = 'นัดแล้ว' | 'เลื่อนนัด' | 'เสร็จสิ้น' | 'ยกเลิก';

export interface Appointment {
  appointmentId: string;
  trackingId: string;
  appointmentDate: string;
  appointmentTime: string;
  location: string;
  inspector: string;
  status: AppointmentStatus;
  note?: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  role: Exclude<UserRole, 'public'>;
  action: string;
  target: string;
  timestamp: string;
  ipAddress: string;
  userAgent: string;
}

export interface SystemUser {
  id: string;
  name: string;
  role: Exclude<UserRole, 'public'>;
  department: string;
  lastLogin: string;
  active: boolean;
}

export interface KPIStats {
  total: number;
  pending: number;
  approved: number;
  issued: number;
  overdue: number;
  todayAppointments: number;
}

export interface TimelineEvent {
  date: string;
  status: RequestStatus;
  description: string;
  actor: string;
}

export interface ConstructionRequest {
  id: string;
  category: string;
  applicantType: string;
  applicantName: string;
  applicantLastName?: string;
  applicantPhone: string;
  identificationNumber: string;
  applicantAddressNo: string;
  applicantAddressMoo: string;
  applicantAddressSubDistrict: string;
  applicantAddressDistrict: string;
  applicantAddressProvince: string;
  projectType: string;
  budget: number;
  landDeedNo: string;
  locationMoo: string;
  locationSubDistrict: string;
  locationDistrict: string;
  locationProvince: string;
  latitude: string;
  longitude: string;
  location: string;
  note?: string;
  submissionDate: string;
  status: RequestStatus;
  timeline: TimelineEvent[];
}

export interface ChartData {
  name: string;
  value: number;
  fill?: string;
}
