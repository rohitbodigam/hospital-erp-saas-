export type Role = 'ADMIN' | 'DOCTOR' | 'RECEPTIONIST' | 'PATIENT';

export type AppointmentStatus = 'SCHEDULED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
export type TreatmentStatus = 'ACTIVE' | 'COMPLETED' | 'ON_HOLD' | 'DISCONTINUED';
export type BillStatus = 'PENDING' | 'PARTIALLY_PAID' | 'PAID' | 'CANCELLED';
export type PaymentMethod = 'CASH' | 'CARD' | 'ONLINE' | 'INSURANCE';
export type BloodGroup = 'A_POS' | 'A_NEG' | 'B_POS' | 'B_NEG' | 'AB_POS' | 'AB_NEG' | 'O_POS' | 'O_NEG' | 'UNKNOWN';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  doctor?: Doctor;
  patient?: Patient;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  _count?: { doctors: number; appointments: number };
}

export interface Doctor {
  id: string;
  userId: string;
  departmentId: string;
  specialization: string;
  licenseNumber: string;
  bio?: string;
  consultFee: number;
  isAvailable: boolean;
  user?: { firstName: string; lastName: string; email: string; phone?: string };
  department?: Department;
}

export interface Patient {
  id: string;
  userId: string;
  patientUid: string;
  dateOfBirth?: string;
  bloodGroup: BloodGroup;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  emergencyContact?: string;
  emergencyName?: string;
  allergies?: string;
  medicalHistory?: string;
  createdAt?: string;
  user?: { firstName: string; lastName: string; email: string; phone?: string };
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  departmentId: string;
  scheduledAt: string;
  duration: number;
  status: AppointmentStatus;
  reason?: string;
  notes?: string;
  tokenNumber?: number;
  patient?: Patient & { user: { firstName: string; lastName: string; phone?: string } };
  doctor?: Doctor & { user: { firstName: string; lastName: string } };
  department?: Department;
  consultation?: Consultation;
  bill?: Bill;
}

export interface Consultation {
  id: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  symptoms?: string;
  diagnosis?: string;
  clinicalNotes?: string;
  temperature?: number;
  bloodPressure?: string;
  pulse?: number;
  weight?: number;
  height?: number;
  followUpDate?: string;
  createdAt: string;
  prescriptions?: Prescription[];
}

export interface PrescriptionItem {
  id: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  route: string;
  notes?: string;
}

export interface Prescription {
  id: string;
  consultationId: string;
  patientId: string;
  doctorId: string;
  notes?: string;
  issuedAt: string;
  items: PrescriptionItem[];
  patient?: Patient & { user: { firstName: string; lastName: string } };
  doctor?: Doctor & { user: { firstName: string; lastName: string } };
  consultation?: { diagnosis?: string; symptoms?: string };
}

export interface Treatment {
  id: string;
  patientId: string;
  doctorId: string;
  title: string;
  description?: string;
  startDate: string;
  endDate?: string;
  status: TreatmentStatus;
  notes?: string;
  followUpAt?: string;
  patient?: Patient & { user: { firstName: string; lastName: string } };
  doctor?: Doctor & { user: { firstName: string; lastName: string } };
}

export interface BillItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Payment {
  id: string;
  billId: string;
  amount: number;
  method: PaymentMethod;
  transactionId?: string;
  paidAt: string;
  notes?: string;
}

export interface Bill {
  id: string;
  patientId: string;
  appointmentId?: string;
  billNumber: string;
  totalAmount: number;
  paidAmount: number;
  discount: number;
  status: BillStatus;
  notes?: string;
  generatedAt: string;
  dueDate?: string;
  patient?: Patient & { user: { firstName: string; lastName: string } };
  items: BillItem[];
  payments: Payment[];
}

export interface DashboardSummary {
  totalPatients: number;
  totalDoctors: number;
  totalDepartments: number;
  todayAppointments: number;
  monthlyAppointments: number;
  totalRevenue: number;
  pendingBills: number;
  recentPatients: (Patient & { user: { firstName: string; lastName: string; email: string } })[];
}
