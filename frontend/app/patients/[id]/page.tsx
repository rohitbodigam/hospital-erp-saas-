'use client';
import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import DashboardLayout from '@/components/layout/DashboardLayout';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import StatusBadge from '@/components/ui/StatusBadge';
import { ArrowLeft, Phone, Mail, MapPin, AlertTriangle, Calendar, Pill, Activity } from 'lucide-react';
import { formatDate, formatDateTime, getAgeFromDOB } from '@/lib/utils';
import { Patient, Appointment, Prescription, Treatment } from '@/types';

export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: patientData, isLoading } = useQuery({
    queryKey: ['patient', id],
    queryFn: () => api.get(`/api/patients/${id}`).then(r => r.data),
  });

  const { data: appointmentsData } = useQuery({
    queryKey: ['patient-appointments', id],
    queryFn: () => api.get(`/api/appointments?patientId=${id}&limit=5`).then(r => r.data),
  });

  const { data: prescriptionsData } = useQuery({
    queryKey: ['patient-prescriptions', id],
    queryFn: () => api.get(`/api/prescriptions?patientId=${id}&limit=5`).then(r => r.data),
  });

  const { data: treatmentsData } = useQuery({
    queryKey: ['patient-treatments', id],
    queryFn: () => api.get(`/api/treatments?patientId=${id}&limit=5`).then(r => r.data),
  });

  const patient: Patient | null = (patientData as { data?: Patient })?.data || null;
  const appointments: Appointment[] = (appointmentsData as { data?: { appointments?: Appointment[] } })?.data?.appointments || [];
  const prescriptions: Prescription[] = (prescriptionsData as { data?: { prescriptions?: Prescription[] } })?.data?.prescriptions || [];
  const treatments: Treatment[] = (treatmentsData as { data?: { treatments?: Treatment[] } })?.data?.treatments || [];

  if (isLoading) return <DashboardLayout><LoadingSpinner size="lg" /></DashboardLayout>;
  if (!patient) return <DashboardLayout><div className="text-center py-16 text-slate-500">Patient not found</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="mb-6">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-slate-700 mb-4 text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Patients
        </button>

        {/* Patient Header */}
        <div className="card">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-teal-500 rounded-2xl flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
              {patient.user?.firstName?.[0]}{patient.user?.lastName?.[0]}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-slate-900">{patient.user?.firstName} {patient.user?.lastName}</h1>
              <div className="flex flex-wrap items-center gap-3 mt-2">
                <span className="font-mono text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">{patient.patientUid}</span>
                <StatusBadge status={patient.bloodGroup} />
                {patient.gender && <span className="badge badge-gray capitalize">{patient.gender.toLowerCase()}</span>}
                <span className="text-sm text-slate-500">{getAgeFromDOB(patient.dateOfBirth)}</span>
              </div>
              <div className="flex flex-wrap gap-4 mt-3">
                {patient.user?.email && (
                  <div className="flex items-center gap-1.5 text-sm text-slate-500">
                    <Mail className="w-4 h-4" /> {patient.user.email}
                  </div>
                )}
                {patient.user?.phone && (
                  <div className="flex items-center gap-1.5 text-sm text-slate-500">
                    <Phone className="w-4 h-4" /> {patient.user.phone}
                  </div>
                )}
                {patient.city && (
                  <div className="flex items-center gap-1.5 text-sm text-slate-500">
                    <MapPin className="w-4 h-4" /> {patient.city}{patient.state ? `, ${patient.state}` : ''}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="space-y-4">
          {/* Medical Info */}
          <div className="card">
            <h3 className="font-semibold text-slate-900 mb-3">Medical Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Date of Birth</span>
                <span className="font-medium">{formatDate(patient.dateOfBirth)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Blood Group</span>
                <StatusBadge status={patient.bloodGroup} />
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Gender</span>
                <span className="font-medium capitalize">{patient.gender?.toLowerCase() || 'N/A'}</span>
              </div>
            </div>
            {patient.allergies && (
              <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg">
                <div className="flex items-center gap-2 text-red-600 font-medium text-sm mb-1">
                  <AlertTriangle className="w-4 h-4" /> Allergies
                </div>
                <p className="text-sm text-red-700">{patient.allergies}</p>
              </div>
            )}
          </div>

          {/* Emergency Contact */}
          {(patient.emergencyName || patient.emergencyContact) && (
            <div className="card">
              <h3 className="font-semibold text-slate-900 mb-3">Emergency Contact</h3>
              <div className="space-y-2 text-sm">
                <div className="text-slate-900 font-medium">{patient.emergencyName}</div>
                <div className="flex items-center gap-1.5 text-slate-500"><Phone className="w-3 h-3" /> {patient.emergencyContact}</div>
              </div>
            </div>
          )}

          {/* Medical History */}
          {patient.medicalHistory && (
            <div className="card">
              <h3 className="font-semibold text-slate-900 mb-3">Medical History</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{patient.medicalHistory}</p>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Appointments */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-500" /> Recent Appointments
              </h3>
            </div>
            {appointments.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-4">No appointments</p>
            ) : (
              <div className="space-y-2">
                {appointments.map(appt => (
                  <div key={appt.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-slate-900">Dr. {appt.doctor?.user.firstName} {appt.doctor?.user.lastName}</div>
                      <div className="text-xs text-slate-500">{formatDateTime(appt.scheduledAt)} · {appt.department?.name}</div>
                    </div>
                    <StatusBadge status={appt.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Prescriptions */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <Pill className="w-4 h-4 text-green-500" /> Recent Prescriptions
              </h3>
            </div>
            {prescriptions.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-4">No prescriptions</p>
            ) : (
              <div className="space-y-2">
                {prescriptions.map(rx => (
                  <div key={rx.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-slate-900">Dr. {rx.doctor?.user.firstName} {rx.doctor?.user.lastName}</div>
                      <div className="text-xs text-slate-500">{rx.items.length} medicine(s) · {formatDate(rx.issuedAt)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Treatments */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-orange-500" /> Treatments
              </h3>
            </div>
            {treatments.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-4">No treatments</p>
            ) : (
              <div className="space-y-2">
                {treatments.map(t => (
                  <div key={t.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-slate-900">{t.title}</div>
                      <div className="text-xs text-slate-500">Started {formatDate(t.startDate)} · Dr. {t.doctor?.user.firstName} {t.doctor?.user.lastName}</div>
                    </div>
                    <StatusBadge status={t.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
