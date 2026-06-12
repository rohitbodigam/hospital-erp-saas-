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
import { Receipt, Plus, Eye, Filter } from 'lucide-react';
import { Bill } from '@/types';
import { formatDate, formatCurrency } from '@/lib/utils';
import BillForm from '@/components/modules/billing/BillForm';
import Link from 'next/link';

export default function BillingPage() {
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
    queryKey: ['bills', statusFilter, page],
    queryFn: () => api.get(`/api/bills?status=${statusFilter}&page=${page}&limit=15`).then(r => r.data),
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: (formData: Record<string, unknown>) => api.post('/api/bills', formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bills'] });
      setShowCreate(false);
      toast.success('Bill generated successfully!');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message || 'Failed to generate bill');
    },
  });

  const bills: Bill[] = data?.data?.bills || [];
  const total = data?.data?.total || 0;
  const totalPages = Math.ceil(total / 15);
  const canCreate = ['ADMIN', 'RECEPTIONIST'].includes(user?.role || '');
  const statusOptions = ['', 'PENDING', 'PARTIALLY_PAID', 'PAID', 'CANCELLED'];

  return (
    <DashboardLayout>
      <PageHeader
        title="Billing & Payments"
        subtitle={`${total} bills generated`}
        actions={
          canCreate ? (
            <button onClick={() => setShowCreate(true)} className="btn-primary">
              <Plus className="w-4 h-4" /> Generate Bill
            </button>
          ) : undefined
        }
      />

      <div className="card mb-4 flex gap-3">
        <Filter className="w-4 h-4 text-slate-400 mt-2.5" />
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="input w-44">
          <option value="">All Bills</option>
          {statusOptions.filter(s => s).map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden p-0">
        {isLoading ? <LoadingSpinner /> : bills.length === 0 ? (
          <EmptyState icon={Receipt} title="No bills found" description="Generated bills will appear here." action={canCreate ? { label: 'Generate Bill', onClick: () => setShowCreate(true) } : undefined} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="table-header">Bill No.</th>
                  <th className="table-header">Patient</th>
                  <th className="table-header">Date</th>
                  <th className="table-header">Total</th>
                  <th className="table-header">Paid</th>
                  <th className="table-header">Due</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {bills.map(bill => (
                  <tr key={bill.id} className="hover:bg-slate-50 transition-colors">
                    <td className="table-cell">
                      <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded">{bill.billNumber}</span>
                    </td>
                    <td className="table-cell font-medium">
                      {bill.patient?.user.firstName} {bill.patient?.user.lastName}
                    </td>
                    <td className="table-cell">{formatDate(bill.generatedAt)}</td>
                    <td className="table-cell font-bold text-slate-900">{formatCurrency(bill.totalAmount)}</td>
                    <td className="table-cell text-green-700 font-medium">{formatCurrency(bill.paidAmount)}</td>
                    <td className="table-cell text-red-600 font-medium">
                      {formatCurrency(Number(bill.totalAmount) - Number(bill.paidAmount))}
                    </td>
                    <td className="table-cell"><StatusBadge status={bill.status} /></td>
                    <td className="table-cell">
                      <Link href={`/billing/${bill.id}`} className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm font-medium">
                        <Eye className="w-3.5 h-3.5" /> View
                      </Link>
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

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Generate New Bill" size="xl">
        <BillForm
          onSubmit={(data) => createMutation.mutate(data)}
          isLoading={createMutation.isPending}
          onCancel={() => setShowCreate(false)}
        />
      </Modal>
    </DashboardLayout>
  );
}
