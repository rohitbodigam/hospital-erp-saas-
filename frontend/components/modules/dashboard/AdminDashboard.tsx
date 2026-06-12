'use client';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import StatsCard from '@/components/ui/StatsCard';
import { Users, Calendar, DollarSign, Building2, UserCog, AlertTriangle, Clock } from 'lucide-react';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { DashboardSummary } from '@/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const { data: summaryData, isLoading } = useQuery<{ data: DashboardSummary }>({
    queryKey: ['dashboard-summary'],
    queryFn: () => api.get('/api/reports/summary').then(r => r.data),
  });

  const { data: revenueData } = useQuery({
    queryKey: ['revenue-report'],
    queryFn: () => api.get('/api/reports/revenue').then(r => r.data),
  });

  const summary = summaryData?.data;
  const revenue = (revenueData as { data?: { monthly?: unknown[] } })?.data?.monthly || [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="stat-card animate-pulse">
              <div className="h-16 bg-slate-100 rounded-lg w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-500 text-sm">Welcome back! Here&apos;s what&apos;s happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Patients" value={summary?.totalPatients ?? 0} icon={Users} color="blue" subtitle="All registered" />
        <StatsCard title="Today's Appointments" value={summary?.todayAppointments ?? 0} icon={Calendar} color="green" subtitle="Scheduled today" />
        <StatsCard title="Total Revenue" value={formatCurrency(summary?.totalRevenue ?? 0)} icon={DollarSign} color="teal" subtitle="Collected" />
        <StatsCard title="Total Doctors" value={summary?.totalDoctors ?? 0} icon={UserCog} color="purple" subtitle="Active physicians" />
        <StatsCard title="Departments" value={summary?.totalDepartments ?? 0} icon={Building2} color="orange" subtitle="Active units" />
        <StatsCard title="Monthly Appts" value={summary?.monthlyAppointments ?? 0} icon={Clock} color="blue" subtitle="This month" />
        <StatsCard title="Pending Bills" value={summary?.pendingBills ?? 0} icon={AlertTriangle} color="red" subtitle="Awaiting payment" />
        <StatsCard title="Active Depts" value={summary?.totalDepartments ?? 0} icon={Building2} color="teal" subtitle="Running units" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="card">
          <h3 className="font-semibold text-slate-900 mb-4">Revenue Overview (6 months)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenue as Record<string, unknown>[]} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(value: number) => [formatCurrency(value), 'Amount']} />
              <Bar dataKey="total" fill="#bfdbfe" radius={4} name="Billed" />
              <Bar dataKey="collected" fill="#2563eb" radius={4} name="Collected" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Patients */}
        <div className="card">
          <h3 className="font-semibold text-slate-900 mb-4">Recently Registered Patients</h3>
          <div className="space-y-3">
            {summary?.recentPatients?.length === 0 && (
              <p className="text-slate-400 text-sm text-center py-8">No patients yet</p>
            )}
            {summary?.recentPatients?.map((p) => (
              <div key={p.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-teal-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {p.user.firstName[0]}{p.user.lastName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-900">{p.user.firstName} {p.user.lastName}</div>
                  <div className="text-xs text-slate-500">{p.patientUid}</div>
                </div>
                <div className="text-xs text-slate-400">{formatDateTime(p.createdAt)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
