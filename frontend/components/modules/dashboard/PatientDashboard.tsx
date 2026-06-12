'use client';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import StatsCard from '@/components/ui/StatsCard';
import StatusBadge from '@/components/ui/StatusBadge';
import { Calendar, Pill, Activity, FileText } from 'lucide-react';
import { formatDateTime, formatDate } from '@/lib/utils';
import { Appointment, Prescription, Treatment } from '@/types';
import Link from 'next/link';

export default function PatientDashboard() {
  const { user } = useAuth();

  const { data: appointmentsData } = useQuery({
    queryKey: ['patient-appointments'],
    queryFn: () => api.get('/api/appointments?limit=5').then(r => r.data),
  });

  const { data: prescriptionsData } = useQuery({
    queryKey: ['patient-prescriptions'],
    queryFn: () => api.get('/api/prescriptions?limit=5').then(r => r.data),
  });

  const { data: treatmentsData } = useQuery({
    queryKey: ['patient-treatments'],
    queryFn: () => api.get('/api/treatments?limit=5').then(r => r.data),
  });

  const appointments: Appointment[] = (appointmentsData as { data?: { appointments?: Appointment[] } })?.data?.appointments || [];
  const prescriptions: Prescription[] = (prescriptionsData as { data?: { prescriptions?: Prescription[] } })?.data?.prescriptions || [];
  const treatments: Treatment[] = (treatmentsData as { data?: { treatments?: Treatment[] } })?.data?.treatments || [];

  const upcoming = appointments.filter(a => ['SCHEDULED', 'CONFIRMED'].includes(a.status));

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-teal-600 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold">Hello, {user?.firstName}! 👋</h1>
        <p className="text-blue-100 mt-1">Here&apos;s your health summary.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <span className="bg-white/20 backdrop-blur text-sm px-3 py-1 rounded-full">
            Patient ID: {user?.patient?.patientUid || 'Loading...'}
          </span>
          {user?.patient?.bloodGroup && (
            <span className="bg-white/20 backdrop-blur text-sm px-3 py-1 rounded-full">
              Blood Group: {user.patient.bloodGroup.replace('_', '')}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Upcoming Appointments" value={upcoming.length} icon={Calendar} color="blue" />
        <StatsCard title="Prescriptions" value={prescriptions.length} icon={Pill} color="green" />
        <StatsCard title="Active Treatments" value={treatments.filter(t => t.status === 'ACTIVE').length} icon={Activity} color="orange" />
        <StatsCard title="Total Records" value={appointments.length} icon={FileText} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Appointments */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Upcoming Appointments</h3>
            <Link href="/appointments" className="text-sm text-blue-600 hover:text-blue-700 font-medium">View all →</Link>
          </div>
          <div className="space-y-3">
            {upcoming.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-6">No upcoming appointments</p>
            ) : upcoming.map(appt => (
              <div key={appt.id} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  #{appt.tokenNumber}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-900">Dr. {appt.doctor?.user.firstName} {appt.doctor?.user.lastName}</div>
                  <div className="text-xs text-slate-500">{appt.department?.name}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-medium text-slate-700">{formatDateTime(appt.scheduledAt)}</div>
                  <StatusBadge status={appt.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Prescriptions */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Recent Prescriptions</h3>
            <Link href="/prescriptions" className="text-sm text-blue-600 hover:text-blue-700 font-medium">View all →</Link>
          </div>
          <div className="space-y-3">
            {prescriptions.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-6">No prescriptions yet</p>
            ) : prescriptions.map(rx => (
              <div key={rx.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Pill className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-900">
                    Dr. {rx.doctor?.user.firstName} {rx.doctor?.user.lastName}
                  </div>
                  <div className="text-xs text-slate-500">{rx.items.length} medicine(s) · {formatDate(rx.issuedAt)}</div>
                </div>
                <Link href={`/prescriptions/${rx.id}`} className="text-blue-600 hover:text-blue-700 text-xs font-medium flex-shrink-0">
                  View →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
