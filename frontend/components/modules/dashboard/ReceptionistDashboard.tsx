'use client';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import StatsCard from '@/components/ui/StatsCard';
import StatusBadge from '@/components/ui/StatusBadge';
import { Calendar, Users, Clock, CheckCircle } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { Appointment } from '@/types';
import Link from 'next/link';

export default function ReceptionistDashboard() {
  const { data: appointmentsData } = useQuery({
    queryKey: ['receptionist-appointments'],
    queryFn: () => api.get('/api/appointments?limit=20').then(r => r.data),
  });

  const { data: patientsData } = useQuery({
    queryKey: ['receptionist-patients'],
    queryFn: () => api.get('/api/patients?limit=5').then(r => r.data),
  });

  const appointments: Appointment[] = (appointmentsData as { data?: { appointments?: Appointment[] } })?.data?.appointments || [];
  const today = appointments.filter(a => {
    const d = new Date(a.scheduledAt);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  });
  const totalPatients = (patientsData as { data?: { total?: number } })?.data?.total || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reception Dashboard</h1>
        <p className="text-slate-500 text-sm">Manage today&apos;s appointments and patient flow.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Today's Appointments" value={today.length} icon={Calendar} color="blue" />
        <StatsCard title="Scheduled" value={today.filter(a => a.status === 'SCHEDULED').length} icon={Clock} color="orange" />
        <StatsCard title="Completed" value={today.filter(a => a.status === 'COMPLETED').length} icon={CheckCircle} color="green" />
        <StatsCard title="Total Patients" value={totalPatients} icon={Users} color="purple" />
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-900">Today&apos;s Queue</h3>
          <Link href="/appointments" className="text-sm text-blue-600 hover:text-blue-700 font-medium">Manage →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="table-header">Token</th>
                <th className="table-header">Patient</th>
                <th className="table-header">Doctor</th>
                <th className="table-header">Time</th>
                <th className="table-header">Status</th>
                <th className="table-header">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {today.length === 0 ? (
                <tr><td colSpan={6} className="table-cell text-center text-slate-400 py-8">No appointments today</td></tr>
              ) : today.map(appt => (
                <tr key={appt.id} className="hover:bg-slate-50 transition-colors">
                  <td className="table-cell"><span className="font-bold text-blue-600">#{appt.tokenNumber}</span></td>
                  <td className="table-cell font-medium">{appt.patient?.user.firstName} {appt.patient?.user.lastName}</td>
                  <td className="table-cell text-slate-500">Dr. {appt.doctor?.user.lastName}</td>
                  <td className="table-cell">{formatDateTime(appt.scheduledAt)}</td>
                  <td className="table-cell"><StatusBadge status={appt.status} /></td>
                  <td className="table-cell">
                    <Link href={`/appointments/${appt.id}`} className="text-blue-600 hover:text-blue-700 text-xs font-medium">View →</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
