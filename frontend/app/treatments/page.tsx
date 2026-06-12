'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/ui/PageHeader';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import Modal from '@/components/ui/Modal';
import StatusBadge from '@/components/ui/StatusBadge';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { Activity, Plus, Filter } from 'lucide-react';
import { Treatment } from '@/types';
import { formatDate } from '@/lib/utils';
import TreatmentForm from '@/components/modules/treatments/TreatmentForm';

export default function TreatmentsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['treatments', statusFilter, page],
    queryFn: () => api.get(`/api/treatments?status=${statusFilter}&page=${page}&limit=15`).then(r => r.data),
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: (formData: Record<string, unknown>) => api.post('/api/treatments', formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['treatments'] });
      setShowCreate(false);
      toast.success('Treatment plan created!');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message || 'Failed to create treatment');
    },
  });

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/api/treatments/${id}`, { status });
      queryClient.invalidateQueries({ queryKey: ['treatments'] });
      toast.success('Treatment status updated');
    } catch {
      toast.error('Failed to update treatment');
    }
  };

  const treatments: Treatment[] = data?.data?.treatments || [];
  const total = data?.data?.total || 0;
  const totalPages = Math.ceil(total / 15);
  const canCreate = ['DOCTOR', 'ADMIN'].includes(user?.role || '');

  const statusOptions = ['', 'ACTIVE', 'COMPLETED', 'ON_HOLD', 'DISCONTINUED'];

  return (
    <DashboardLayout>
      <PageHeader
        title="Treatment Plans"
        subtitle={`${total} treatment records`}
        actions={
          canCreate ? (
            <button onClick={() => setShowCreate(true)} className="btn-primary">
              <Plus className="w-4 h-4" /> New Treatment Plan
            </button>
          ) : undefined
        }
      />

      <div className="card mb-4 flex gap-3">
        <Filter className="w-4 h-4 text-slate-400 mt-2.5" />
        <select
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="input w-44"
        >
          <option value="">All Status</option>
          {statusOptions.filter(s => s).map(s => (
            <option key={s} value={s}>{s.replace('_', ' ')}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-hidden p-0">
        {isLoading ? <LoadingSpinner /> : treatments.length === 0 ? (
          <EmptyState icon={Activity} title="No treatments found" description="Treatment plans will appear here." action={canCreate ? { label: 'Create Treatment Plan', onClick: () => setShowCreate(true) } : undefined} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="table-header">Patient</th>
                  <th className="table-header">Doctor</th>
                  <th className="table-header">Treatment</th>
                  <th className="table-header">Start Date</th>
                  <th className="table-header">End Date</th>
                  <th className="table-header">Follow-up</th>
                  <th className="table-header">Status</th>
                  {canCreate && <th className="table-header">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {treatments.map(t => (
                  <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                    <td className="table-cell font-medium">
                      {t.patient?.user.firstName} {t.patient?.user.lastName}
                    </td>
                    <td className="table-cell">Dr. {t.doctor?.user.firstName} {t.doctor?.user.lastName}</td>
                    <td className="table-cell">
                      <div className="font-medium text-slate-900">{t.title}</div>
                      {t.description && <div className="text-xs text-slate-500 truncate max-w-xs">{t.description}</div>}
                    </td>
                    <td className="table-cell">{formatDate(t.startDate)}</td>
                    <td className="table-cell">{t.endDate ? formatDate(t.endDate) : '—'}</td>
                    <td className="table-cell">
                      {t.followUpAt ? (
                        <span className="text-blue-600 text-xs font-medium">{formatDate(t.followUpAt)}</span>
                      ) : '—'}
                    </td>
                    <td className="table-cell"><StatusBadge status={t.status} /></td>
                    {canCreate && (
                      <td className="table-cell">
                        <div className="flex items-center gap-1">
                          {t.status === 'ACTIVE' && (
                            <button onClick={() => updateStatus(t.id, 'COMPLETED')} className="text-xs text-green-600 hover:text-green-700 font-medium">Complete</button>
                          )}
                          {['ACTIVE', 'COMPLETED'].includes(t.status) && (
                            <button onClick={() => updateStatus(t.id, 'ON_HOLD')} className="text-xs text-yellow-600 hover:text-yellow-700 font-medium">Hold</button>
                          )}
                          {t.status === 'ON_HOLD' && (
                            <button onClick={() => updateStatus(t.id, 'ACTIVE')} className="text-xs text-blue-600 hover:text-blue-700 font-medium">Resume</button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
            <p className="text-sm text-slate-500">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-secondary disabled:opacity-40">Previous</button>
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="btn-secondary disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Treatment Plan" size="lg">
        <TreatmentForm
          onSubmit={(data) => createMutation.mutate(data)}
          isLoading={createMutation.isPending}
          onCancel={() => setShowCreate(false)}
        />
      </Modal>
    </DashboardLayout>
  );
}
