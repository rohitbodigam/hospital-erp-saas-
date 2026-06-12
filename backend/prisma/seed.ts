import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Clean existing data (in reverse order of dependencies)
  await prisma.payment.deleteMany({});
  await prisma.billItem.deleteMany({});
  await prisma.bill.deleteMany({});
  await prisma.prescriptionItem.deleteMany({});
  await prisma.prescription.deleteMany({});
  await prisma.consultation.deleteMany({});
  await prisma.treatment.deleteMany({});
  await prisma.appointment.deleteMany({});
  await prisma.patient.deleteMany({});
  await prisma.doctor.deleteMany({});
  await prisma.department.deleteMany({});
  await prisma.auditLog.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Create Departments
  console.log('Creating departments...');
  const cardiology = await prisma.department.create({
    data: { name: 'Cardiology', description: 'Heart and cardiovascular system' },
  });
  const orthopedics = await prisma.department.create({
    data: { name: 'Orthopedics', description: 'Bones, joints, and musculoskeletal system' },
  });
  const pediatrics = await prisma.department.create({
    data: { name: 'Pediatrics', description: 'Child and infant healthcare' },
  });
  const neurology = await prisma.department.create({
    data: { name: 'Neurology', description: 'Brain and nervous system' },
  });
  const generalMed = await prisma.department.create({
    data: { name: 'General Medicine', description: 'Primary healthcare and general illnesses' },
  });

  // 3. Create Admin & Receptionist
  console.log('Creating staff...');
  const adminPass = await bcrypt.hash('Admin@123', 12);
  const recepPass = await bcrypt.hash('Reception@123', 12);
  const docPass = await bcrypt.hash('Doctor@123', 12);
  const patientPass = await bcrypt.hash('Patient@123', 12);

  await prisma.user.create({
    data: {
      email: 'admin@hospital.com',
      passwordHash: adminPass,
      firstName: 'System',
      lastName: 'Admin',
      phone: '9999999999',
      role: 'ADMIN',
    },
  });

  await prisma.user.create({
    data: {
      email: 'reception@hospital.com',
      passwordHash: recepPass,
      firstName: 'Front',
      lastName: 'Desk',
      phone: '8888888888',
      role: 'RECEPTIONIST',
    },
  });

  // 4. Create Doctors
  console.log('Creating doctors...');
  const drRamesh = await prisma.user.create({
    data: {
      email: 'dr.ramesh@hospital.com',
      passwordHash: docPass,
      firstName: 'Ramesh',
      lastName: 'Kumar',
      phone: '9876543210',
      role: 'DOCTOR',
      doctor: {
        create: {
          departmentId: cardiology.id,
          specialization: 'Cardiologist',
          licenseNumber: 'MCI-12345',
          bio: '15+ years experience in interventional cardiology',
          consultFee: 1000,
        },
      },
    },
    include: { doctor: true },
  });

  const drAnanya = await prisma.user.create({
    data: {
      email: 'dr.ananya@hospital.com',
      passwordHash: docPass,
      firstName: 'Ananya',
      lastName: 'Sharma',
      phone: '9876543211',
      role: 'DOCTOR',
      doctor: {
        create: {
          departmentId: generalMed.id,
          specialization: 'General Physician',
          licenseNumber: 'MCI-12346',
          bio: 'Expert in treating infectious diseases and general ailments',
          consultFee: 500,
        },
      },
    },
    include: { doctor: true },
  });

  const drSuresh = await prisma.user.create({
    data: {
      email: 'dr.suresh@hospital.com',
      passwordHash: docPass,
      firstName: 'Suresh',
      lastName: 'Menon',
      phone: '9876543212',
      role: 'DOCTOR',
      doctor: {
        create: {
          departmentId: orthopedics.id,
          specialization: 'Orthopedic Surgeon',
          licenseNumber: 'MCI-12347',
          bio: 'Specializes in joint replacements and sports injuries',
          consultFee: 800,
        },
      },
    },
    include: { doctor: true },
  });

  // 5. Create Patients
  console.log('Creating patients...');
  const p1 = await prisma.user.create({
    data: {
      email: 'patient1@example.com',
      passwordHash: patientPass,
      firstName: 'Rahul',
      lastName: 'Verma',
      phone: '9000000001',
      role: 'PATIENT',
      patient: {
        create: {
          patientUid: 'PID-2024-00101',
          dateOfBirth: new Date('1985-05-15'),
          bloodGroup: 'O_POS',
          gender: 'Male',
          address: '123 Main St',
          city: 'Mumbai',
          state: 'Maharashtra',
        },
      },
    },
    include: { patient: true },
  });

  const p2 = await prisma.user.create({
    data: {
      email: 'patient2@example.com',
      passwordHash: patientPass,
      firstName: 'Priya',
      lastName: 'Singh',
      phone: '9000000002',
      role: 'PATIENT',
      patient: {
        create: {
          patientUid: 'PID-2024-00102',
          dateOfBirth: new Date('1992-08-22'),
          bloodGroup: 'A_POS',
          gender: 'Female',
          address: '456 Park Avenue',
          city: 'Delhi',
          state: 'Delhi',
          allergies: 'Penicillin',
        },
      },
    },
    include: { patient: true },
  });

  // 6. Create Appointments & Consultations
  console.log('Creating appointments & records...');
  
  // Past completed appointment with consultation, prescription and bill
  const pastAppt = await prisma.appointment.create({
    data: {
      patientId: p1.patient!.id,
      doctorId: drAnanya.doctor!.id,
      departmentId: generalMed.id,
      scheduledAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      duration: 30,
      status: 'COMPLETED',
      tokenNumber: 1,
      reason: 'Fever and cold',
    },
  });

  const consult = await prisma.consultation.create({
    data: {
      appointmentId: pastAppt.id,
      patientId: p1.patient!.id,
      doctorId: drAnanya.doctor!.id,
      symptoms: 'High fever, runny nose, body ache for 2 days',
      diagnosis: 'Viral Fever',
      temperature: 38.5,
      bloodPressure: '120/80',
      pulse: 88,
      weight: 75,
    },
  });

  await prisma.prescription.create({
    data: {
      consultationId: consult.id,
      patientId: p1.patient!.id,
      doctorId: drAnanya.doctor!.id,
      items: {
        create: [
          { medicineName: 'Paracetamol 500mg', dosage: '1 tablet', frequency: 'Three times daily', duration: '5 days', route: 'Oral' },
          { medicineName: 'Cetirizine 10mg', dosage: '1 tablet', frequency: 'At bedtime', duration: '5 days', route: 'Oral' },
        ],
      },
    },
  });

  await prisma.bill.create({
    data: {
      patientId: p1.patient!.id,
      appointmentId: pastAppt.id,
      billNumber: 'BILL-202401-1001',
      totalAmount: 500,
      paidAmount: 500,
      discount: 0,
      status: 'PAID',
      items: {
        create: [
          { description: 'Consultation Fee - General Medicine', quantity: 1, unitPrice: 500, total: 500 },
        ],
      },
      payments: {
        create: [{ amount: 500, method: 'CASH', paidAt: new Date() }],
      },
    },
  });

  // Upcoming appointment
  await prisma.appointment.create({
    data: {
      patientId: p2.patient!.id,
      doctorId: drRamesh.doctor!.id,
      departmentId: cardiology.id,
      scheduledAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // Tomorrow
      duration: 45,
      status: 'CONFIRMED',
      tokenNumber: 2,
      reason: 'Routine cardiac checkup',
    },
  });

  // Active Treatment
  await prisma.treatment.create({
    data: {
      patientId: p1.patient!.id,
      doctorId: drSuresh.doctor!.id,
      title: 'Knee Physiotherapy',
      description: 'Rehabilitation for right knee ligament sprain',
      startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      status: 'ACTIVE',
      notes: 'Patient showing good progress. Continue exercises.',
      followUpAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    },
  });

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
