'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/ui/PageHeader';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import Modal from '@/components/ui/Modal';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { Pill, Plus, Eye, Printer } from 'lucide-react';
import { Prescription } from '@/types';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';
import PrescriptionForm from '@/components/modules/prescriptions/PrescriptionForm';

export default function PrescriptionsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['prescriptions', page],
    queryFn: () => api.get(`/api/prescriptions?page=${page}&limit=15`).then(r => r.data),
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: (formData: Record<string, unknown>) => api.post('/api/prescriptions', formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prescriptions'] });
      setShowCreate(false);
      toast.success('Prescription created!');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message || 'Failed to create prescription');
    },
  });

  const prescriptions: Prescription[] = data?.data?.prescriptions || [];
  const total = data?.data?.total || 0;
  const totalPages = Math.ceil(total / 15);
  const canCreate = ['DOCTOR', 'ADMIN'].includes(user?.role || '');

  return (
    <DashboardLayout>
      <PageHeader
        title="Prescriptions"
        subtitle={`${total} prescription records`}
        actions={
          canCreate ? (
            <button onClick={() => setShowCreate(true)} className="btn-primary">
              <Plus className="w-4 h-4" /> New Prescription
            </button>
          ) : undefined
        }
      />

      <div className="card overflow-hidden p-0">
        {isLoading ? <LoadingSpinner /> : prescriptions.length === 0 ? (
          <EmptyState icon={Pill} title="No prescriptions found" description="Prescription records will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="table-header">Date</th>
                  <th className="table-header">Patient</th>
                  <th className="table-header">Doctor</th>
                  <th className="table-header">Diagnosis</th>
                  <th className="table-header">Medicines</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {prescriptions.map(rx => (
                  <tr key={rx.id} className="hover:bg-slate-50 transition-colors">
                    <td className="table-cell">{formatDate(rx.issuedAt)}</td>
                    <td className="table-cell">
                      <Link href={`/patients/${rx.patientId}`} className="font-medium text-blue-600 hover:text-blue-700">
                        {rx.patient?.user.firstName} {rx.patient?.user.lastName}
                      </Link>
                    </td>
                    <td className="table-cell">Dr. {rx.doctor?.user.firstName} {rx.doctor?.user.lastName}</td>
                    <td className="table-cell max-w-xs">
                      <span className="text-xs text-slate-600 truncate block">{rx.consultation?.diagnosis || '—'}</span>
                    </td>
                    <td className="table-cell">
                      <div className="flex flex-wrap gap-1">
                        {rx.items.slice(0, 2).map(item => (
                          <span key={item.id} className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">
                            {item.medicineName}
                          </span>
                        ))}
                        {rx.items.length > 2 && (
                          <span className="text-xs text-slate-500">+{rx.items.length - 2} more</span>
                        )}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <Link href={`/prescriptions/${rx.id}`} className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm font-medium">
                          <Eye className="w-3.5 h-3.5" /> View
                        </Link>
                        <Link href={`/prescriptions/${rx.id}/print`} className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-700 text-sm">
                          <Printer className="w-3.5 h-3.5" /> Print
                        </Link>
                      </div>
                    </td>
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

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Prescription" size="xl">
        <PrescriptionForm
          onSubmit={(data) => createMutation.mutate(data)}
          isLoading={createMutation.isPending}
          onCancel={() => setShowCreate(false)}
        />
      </Modal>
    </DashboardLayout>
  );
}
