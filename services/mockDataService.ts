
import { ConstructionRequest, RequestStatus, KPIStats, TimelineEvent, ApplicantType, RequestCategory } from '../types';

// Helper to generate random dates
const randomDate = (start: Date, end: Date) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString().split('T')[0];
};

const PROJECT_TYPES = ['ที่อยู่อาศัย', 'อาคารพาณิชย์', 'โรงงานอุตสาหกรรม', 'สาธารณูปโภค'];
const FIRST_NAMES = ['สมชาย', 'วิชัย', 'สุรศักดิ์', 'มานี', 'ปิติ', 'วีระ', 'กานดา'];
const LAST_NAMES = ['ใจดี', 'รักชาติ', 'มีทรัพย์', 'ขยันงาน', 'สุขใจ', 'มั่นคง', 'เจริญ'];
const COMPANIES = ['บจก. สร้างบ้านสวย', 'บจก. ก่อสร้างไทย', 'หจก. ร้อยเอ็ดวิศวกรรม', 'บมจ. อีสานพัฒนา'];

// Generate Mock Requests
const generateMockRequests = (count: number): ConstructionRequest[] => {
  return Array.from({ length: count }, (_, i) => {
    const statusValues = Object.values(RequestStatus);
    const categoryValues = Object.values(RequestCategory);
    
    const status = statusValues[Math.floor(Math.random() * statusValues.length)];
    const category = categoryValues[Math.floor(Math.random() * categoryValues.length)];
    
    const id = `TRK-${2024001 + i}`;
    
    // Determine Applicant Type
    const isPerson = Math.random() > 0.3;
    const applicantType = isPerson ? ApplicantType.PERSON : ApplicantType.JURISTIC;
    const applicantName = isPerson 
        ? FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)] 
        : COMPANIES[Math.floor(Math.random() * COMPANIES.length)];
    const applicantLastName = isPerson 
        ? LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)] 
        : undefined;

    const timeline: TimelineEvent[] = [
      {
        date: randomDate(new Date(2024, 0, 1), new Date(2024, 2, 1)),
        status: RequestStatus.PENDING,
        description: `ยื่นคำร้อง: ${category}`,
        actor: 'ผู้ยื่นคำขอ'
      }
    ];

    if (status !== RequestStatus.PENDING) {
      timeline.push({
        date: randomDate(new Date(2024, 2, 2), new Date(2024, 4, 1)),
        status: RequestStatus.IN_PROGRESS,
        description: 'เจ้าหน้าที่รับเรื่องและตรวจสอบเอกสาร',
        actor: 'เจ้าหน้าที่สมชาย'
      });
    }

    if (status === RequestStatus.APPROVED) {
      timeline.push({
        date: randomDate(new Date(2024, 4, 2), new Date(2024, 5, 1)),
        status: RequestStatus.APPROVED,
        description: 'อนุมัติใบอนุญาตและออกเอกสาร',
        actor: 'หัวหน้าฝ่ายโยธา'
      });
    } else if (status === RequestStatus.REJECTED) {
      timeline.push({
        date: randomDate(new Date(2024, 4, 2), new Date(2024, 5, 1)),
        status: RequestStatus.REJECTED,
        description: 'เอกสารไม่ครบถ้วน กรุณาแก้ไขแบบแปลน',
        actor: 'เจ้าหน้าที่สมชาย'
      });
    }

    const moo = Math.floor(Math.random() * 23) + 1;
    const locationMoo = `${moo}`;
    const locationSubDistrict = 'เหนือเมือง';
    const locationDistrict = 'เมืองร้อยเอ็ด';
    const locationProvince = 'ร้อยเอ็ด';
    
    // Random note sometimes
    const hasNote = Math.random() > 0.7;
    const note = hasNote ? 'กรุณาตรวจสอบระยะร่นจากแนวเขตที่ดินเพิ่มเติม' : '';

    return {
      id,
      category,
      applicantType,
      applicantName,
      applicantLastName,
      applicantPhone: `08${Math.floor(Math.random() * 90000000 + 10000000)}`,
      identificationNumber: `${Math.floor(Math.random() * 9000000000000 + 1000000000000)}`,
      
      applicantAddressNo: `${Math.floor(Math.random() * 999)}`,
      applicantAddressMoo: `${Math.floor(Math.random() * 20) + 1}`,
      applicantAddressSubDistrict: 'เหนือเมือง',
      applicantAddressDistrict: 'เมืองร้อยเอ็ด',
      applicantAddressProvince: 'ร้อยเอ็ด',

      projectType: PROJECT_TYPES[Math.floor(Math.random() * PROJECT_TYPES.length)],
      budget: Math.floor(Math.random() * 10000000) + 500000,
      
      landDeedNo: `${Math.floor(Math.random() * 90000) + 10000}`,
      locationMoo,
      locationSubDistrict,
      locationDistrict,
      locationProvince,
      
      // Random coords around Roi Et city center
      latitude: (16.0538 + (Math.random() - 0.5) * 0.04).toFixed(6),
      longitude: (103.6525 + (Math.random() - 0.5) * 0.04).toFixed(6),
      
      location: `หมู่ ${locationMoo} ต.${locationSubDistrict} อ.${locationDistrict}`, // Derived
      
      note,

      submissionDate: timeline[0].date,
      status,
      timeline: timeline.reverse() // Newest first
    };
  });
};

const MOCK_DB = generateMockRequests(50);

export const MockService = {
  getAllRequests: async (): Promise<ConstructionRequest[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...MOCK_DB]), 500));
  },

  getRequestById: async (id: string): Promise<ConstructionRequest | undefined> => {
    return new Promise((resolve) => setTimeout(() => resolve(MOCK_DB.find(r => r.id === id)), 600));
  },

  getKPIs: async (): Promise<KPIStats> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          total: MOCK_DB.length,
          pending: MOCK_DB.filter(r => r.status === RequestStatus.PENDING || r.status === RequestStatus.IN_PROGRESS).length,
          approved: MOCK_DB.filter(r => r.status === RequestStatus.APPROVED).length,
          issued: MOCK_DB.filter(r => r.status === RequestStatus.APPROVED).length // Assuming approved = issued for mock
        });
      }, 400);
    });
  },

  updateRequest: async (id: string, updates: Partial<ConstructionRequest>): Promise<boolean> => {
    return new Promise((resolve) => {
      const idx = MOCK_DB.findIndex(r => r.id === id);
      if (idx !== -1) {
        const current = MOCK_DB[idx];
        const changes: string[] = [];

        // Track specific changes for history log
        if (updates.status && updates.status !== current.status) {
            changes.push(`สถานะ: ${current.status} -> ${updates.status}`);
        }
        if (updates.budget && updates.budget !== current.budget) {
            changes.push(`งบประมาณ: ${current.budget.toLocaleString()} -> ${updates.budget?.toLocaleString()}`);
        }
        if (updates.category && updates.category !== current.category) {
            changes.push(`ประเภทคำขอ: ${current.category} -> ${updates.category}`);
        }
        if (updates.note !== undefined && updates.note !== current.note) {
            changes.push(`บันทึกข้อความเจ้าหน้าที่`);
        }

        // Apply updates
        const updatedRequest = { ...current, ...updates };

        // Generate Timeline Event if there are meaningful changes
        if (changes.length > 0) {
            updatedRequest.timeline = [
                {
                    date: new Date().toISOString().split('T')[0],
                    status: updatedRequest.status,
                    description: `แก้ไขข้อมูล: ${changes.join(', ')}`,
                    actor: 'Admin' // In real app, this comes from auth context
                },
                ...current.timeline
            ];
        } else {
             // Check if any other fields changed (generic update)
             const isModified = JSON.stringify({...current, timeline:[]}) !== JSON.stringify({...updatedRequest, timeline:[]});
             if (isModified) {
                 updatedRequest.timeline = [
                    {
                        date: new Date().toISOString().split('T')[0],
                        status: updatedRequest.status,
                        description: `แก้ไขรายละเอียดทั่วไป`,
                        actor: 'Admin'
                    },
                    ...current.timeline
                ];
             }
        }
        
        MOCK_DB[idx] = updatedRequest;
        resolve(true);
      } else {
        resolve(false);
      }
    });
  },

  createRequest: async (request: Partial<ConstructionRequest>): Promise<ConstructionRequest> => {
      const newReq: ConstructionRequest = {
          id: `TRK-${2024001 + MOCK_DB.length}`,
          category: request.category || RequestCategory.OR1_PERMIT,
          applicantType: request.applicantType || ApplicantType.PERSON,
          applicantName: request.applicantName || '',
          applicantLastName: request.applicantLastName,
          applicantPhone: request.applicantPhone || '',
          identificationNumber: request.identificationNumber || '',
          
          applicantAddressNo: request.applicantAddressNo || '',
          applicantAddressMoo: request.applicantAddressMoo || '',
          applicantAddressSubDistrict: request.applicantAddressSubDistrict || '',
          applicantAddressDistrict: request.applicantAddressDistrict || '',
          applicantAddressProvince: request.applicantAddressProvince || '',

          projectType: request.projectType || 'ที่อยู่อาศัย',
          budget: request.budget || 0,

          landDeedNo: request.landDeedNo || '',
          locationMoo: request.locationMoo || '',
          locationSubDistrict: request.locationSubDistrict || 'เหนือเมือง',
          locationDistrict: request.locationDistrict || 'เมืองร้อยเอ็ด',
          locationProvince: request.locationProvince || 'ร้อยเอ็ด',
          
          latitude: request.latitude || '16.053800',
          longitude: request.longitude || '103.652500',
          
          location: `หมู่ ${request.locationMoo || '-'} ต.${request.locationSubDistrict || 'เหนือเมือง'}`,
          
          note: request.note || '',

          submissionDate: new Date().toISOString().split('T')[0],
          status: RequestStatus.PENDING,
          timeline: [{
              date: new Date().toISOString().split('T')[0],
              status: RequestStatus.PENDING,
              description: 'สร้างคำขอใหม่',
              actor: 'Admin'
          }]
      };
      MOCK_DB.unshift(newReq);
      return newReq;
  },

  resetDatabase: async (): Promise<void> => {
    return new Promise((resolve) => {
      MOCK_DB.splice(0, MOCK_DB.length);
      const newData = generateMockRequests(50);
      MOCK_DB.push(...newData);
      resolve();
    });
  }
};
