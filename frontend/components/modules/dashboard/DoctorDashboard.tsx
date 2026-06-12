'use client';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import StatsCard from '@/components/ui/StatsCard';
import StatusBadge from '@/components/ui/StatusBadge';
import { Calendar, Users, FileText, Clock } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { Appointment } from '@/types';
import Link from 'next/link';

export default function DoctorDashboard() {
  const { user } = useAuth();

  const { data: appointmentsData } = useQuery({
    queryKey: ['doctor-appointments'],
    queryFn: () => api.get('/api/appointments?limit=10').then(r => r.data),
  });

  const appointments: Appointment[] = (appointmentsData as { data?: { appointments?: Appointment[] } })?.data?.appointments || [];
  const today = appointments.filter(a => {
    const d = new Date(a.scheduledAt);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome, Dr. {user?.lastName}</h1>
        <p className="text-slate-500 text-sm">Here&apos;s your schedule for today.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Today's Appointments" value={today.length} icon={Calendar} color="blue" />
        <StatsCard title="Pending" value={today.filter(a => a.status === 'SCHEDULED').length} icon={Clock} color="orange" />
        <StatsCard title="Completed" value={today.filter(a => a.status === 'COMPLETED').length} icon={FileText} color="green" />
        <StatsCard title="Total This Month" value={appointments.length} icon={Users} color="purple" />
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-900">Today&apos;s Schedule</h3>
          <Link href="/appointments" className="text-sm text-blue-600 hover:text-blue-700 font-medium">View all →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="table-header">Token</th>
                <th className="table-header">Patient</th>
                <th className="table-header">Time</th>
                <th className="table-header">Reason</th>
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
                  <td className="table-cell">{formatDateTime(appt.scheduledAt)}</td>
                  <td className="table-cell text-slate-500 max-w-xs truncate">{appt.reason || '—'}</td>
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
