'use client';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/ui/PageHeader';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, Users, Calendar, DollarSign } from 'lucide-react';

const PIE_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function ReportsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push('/login');
    if (!loading && user && user.role === 'PATIENT') router.push('/dashboard');
  }, [user, loading, router]);

  const { data: summaryData, isLoading: summaryLoading } = useQuery({
    queryKey: ['report-summary'],
    queryFn: () => api.get('/api/reports/summary').then(r => r.data),
    enabled: !!user,
  });

  const { data: revenueData, isLoading: revenueLoading } = useQuery({
    queryKey: ['report-revenue'],
    queryFn: () => api.get('/api/reports/revenue').then(r => r.data),
    enabled: !!user,
  });

  const { data: apptData, isLoading: apptLoading } = useQuery({
    queryKey: ['report-appointments'],
    queryFn: () => api.get('/api/reports/appointments').then(r => r.data),
    enabled: !!user,
  });

  const summary = summaryData?.data;
  const revenue = revenueData?.data?.monthly || [];
  const apptByStatus = apptData?.data?.byStatus || [];
  const apptByDept = apptData?.data?.byDepartment || [];

  const pieData = apptByStatus.map((s: { status: string; _count: { id: number } }) => ({
    name: s.status.replace('_', ' '),
    value: s._count.id,
  }));

  const deptBarData = apptByDept.slice(0, 6).map((d: { department?: { name: string }; _count: { id: number } }) => ({
    name: d.department?.name?.split(' ')[0] || 'Other',
    appointments: d._count.id,
  }));

  return (
    <DashboardLayout>
      <PageHeader title="Reports & Analytics" subtitle="Hospital performance overview" />

      {summaryLoading ? <LoadingSpinner size="lg" /> : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Patients', value: summary?.totalPatients?.toLocaleString() || '0', icon: Users, color: 'blue' },
              { label: "Today's Appointments", value: summary?.todayAppointments?.toLocaleString() || '0', icon: Calendar, color: 'teal' },
              { label: 'Monthly Appointments', value: summary?.monthlyAppointments?.toLocaleString() || '0', icon: TrendingUp, color: 'purple' },
              { label: 'Total Revenue', value: formatCurrency(summary?.totalRevenue || 0), icon: DollarSign, color: 'green' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="card">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
                    <p className="text-2xl font-bold text-slate-900">{value}</p>
                  </div>
                  <div className={`w-10 h-10 bg-${color}-50 rounded-xl flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 text-${color}-600`} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Revenue Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="card">
              <h3 className="font-semibold text-slate-900 mb-4">Revenue Trend (6 Months)</h3>
              {revenueLoading ? <LoadingSpinner /> : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={revenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                    <Tooltip
                      formatter={(value: number) => [formatCurrency(value), '']}
                      contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                    />
                    <Bar dataKey="collected" name="Collected" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="total" name="Billed" fill="#E2E8F0" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="card">
              <h3 className="font-semibold text-slate-900 mb-4">Appointments by Status</h3>
              {apptLoading ? <LoadingSpinner /> : pieData.length === 0 ? (
                <div className="flex items-center justify-center h-[280px] text-slate-400 text-sm">No appointment data available</div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((_: unknown, index: number) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Appointments by Department */}
          <div className="card">
            <h3 className="font-semibold text-slate-900 mb-4">Appointments by Department (Last 30 Days)</h3>
            {apptLoading ? <LoadingSpinner /> : deptBarData.length === 0 ? (
              <div className="flex items-center justify-center h-[220px] text-slate-400 text-sm">No department data available</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={deptBarData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={80} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                  <Bar dataKey="appointments" fill="#10B981" radius={[0, 4, 4, 0]} label={{ position: 'right', fontSize: 11 }} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Recent Patients */}
          {summary?.recentPatients?.length > 0 && (
            <div className="card mt-6">
              <h3 className="font-semibold text-slate-900 mb-4">Recently Registered Patients</h3>
              <div className="space-y-2">
                {summary.recentPatients.map((p: { id: string; patientUid?: string; user: { firstName: string; lastName: string; email: string }; createdAt: string }) => (
                  <div key={p.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-teal-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {p.user.firstName[0]}{p.user.lastName[0]}
                      </div>
                      <div>
                        <div className="font-medium text-slate-900 text-sm">{p.user.firstName} {p.user.lastName}</div>
                        <div className="text-xs text-slate-500">{p.user.email}</div>
                      </div>
                    </div>
                    <div className="text-xs text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
