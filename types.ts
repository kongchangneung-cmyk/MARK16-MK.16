
export enum RequestStatus {
  PENDING = 'รอตรวจสอบ',
  APPROVED = 'อนุมัติ',
  REJECTED = 'ถูกตีกลับ',
  IN_PROGRESS = 'อยู่ระหว่างดำเนินการ'
}

export enum ApplicantType {
  PERSON = 'บุคคลธรรมดา',
  JURISTIC = 'นิติบุคคล'
}

// PDF Page 2: Specific Request Categories
export enum RequestCategory {
  OR1_PERMIT = 'ขออนุญาตก่อสร้าง (อ.1)',
  CHANGE_USE = 'ขอเปลี่ยนการใช้อาคาร',
  CIVIL_CHECK = 'แจ้งการก่อสร้าง (ตรวจสอบเชิงรุก)',
  ROR1_INSPECTION = 'ตรวจสอบสภาพอาคาร (ร.1)',
  SECTION_32 = 'อาคารควบคุมการใช้ (ม.32)',
  ADMIN_ORDER = 'คำสั่งทางปกครอง (ม.40/41/42)',
  CERTIFICATE = 'รับรองสิ่งปลูกสร้าง'
}

export interface TimelineEvent {
  date: string;
  status: RequestStatus;
  description: string;
  actor: string; // e.g., "System", "Officer Smith"
}

export interface ConstructionRequest {
  id: string; // Tracking ID
  
  // PDF Requirement: Request Category
  // Changed from RequestCategory enum to string to support dynamic topics
  category: string;

  // Applicant Information
  applicantType: string; // ApplicantType
  applicantName: string; // First Name or Company Name
  applicantLastName?: string; // Only for Person
  applicantPhone: string;
  identificationNumber: string; // ID Card or Juristic ID (13 digits)

  // Applicant Address
  applicantAddressNo: string;
  applicantAddressMoo: string;
  applicantAddressSubDistrict: string;
  applicantAddressDistrict: string;
  applicantAddressProvince: string;

  // Project Information
  projectType: string; // e.g., Residential, Commercial
  budget: number;
  
  // Project Location Details
  landDeedNo: string;
  locationMoo: string;
  locationSubDistrict: string; // Default: เหนือเมือง
  locationDistrict: string; // Default: เมืองร้อยเอ็ด
  locationProvince: string; // Default: ร้อยเอ็ด
  
  // Coordinates
  latitude: string;
  longitude: string;

  // Derived/Legacy
  location: string; // Display string (e.g., "Moo 1, Nuea Mueang")
  
  // Officer Notes
  note?: string;

  submissionDate: string;
  status: RequestStatus;
  timeline: TimelineEvent[];
}

export interface KPIStats {
  total: number;
  pending: number;
  approved: number;
  issued: number;
}

export interface ChartData {
  name: string;
  value: number;
  fill?: string;
}
