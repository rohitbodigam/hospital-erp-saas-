'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/ui/PageHeader';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import StatusBadge from '@/components/ui/StatusBadge';
import { formatDate, formatDateTime } from '@/lib/utils';
import { FileText, Eye, Search } from 'lucide-react';
import { Consultation } from '@/types';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function ConsultationsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['consultations', page],
    queryFn: () => api.get(`/api/consultations?page=${page}&limit=15`).then(r => r.data),
    enabled: !!user,
  });

  const consultations: Consultation[] = data?.data?.consultations || [];
  const total = data?.data?.total || 0;
  const totalPages = Math.ceil(total / 15);

  return (
    <DashboardLayout>
      <PageHeader
        title="Consultations"
        subtitle={`${total} consultation records`}
      />

      <div className="card overflow-hidden p-0">
        {isLoading ? <LoadingSpinner /> : consultations.length === 0 ? (
          <EmptyState icon={FileText} title="No consultations found" description="Consultation records appear here after doctors complete an appointment." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="table-header">Date</th>
                  <th className="table-header">Patient</th>
                  <th className="table-header">Doctor</th>
                  <th className="table-header">Symptoms</th>
                  <th className="table-header">Diagnosis</th>
                  <th className="table-header">Follow-up</th>
                  <th className="table-header">Rx</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {consultations.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="table-cell">{formatDateTime(c.createdAt)}</td>
                    <td className="table-cell">
                      <Link href={`/patients/${c.patientId}`} className="font-medium text-blue-600 hover:text-blue-700">
                        {(c as unknown as { patient?: { user: { firstName: string; lastName: string } } }).patient?.user.firstName} {(c as unknown as { patient?: { user: { firstName: string; lastName: string } } }).patient?.user.lastName}
                      </Link>
                    </td>
                    <td className="table-cell">
                      Dr. {(c as unknown as { doctor?: { user: { firstName: string; lastName: string } } }).doctor?.user.firstName} {(c as unknown as { doctor?: { user: { firstName: string; lastName: string } } }).doctor?.user.lastName}
                    </td>
                    <td className="table-cell max-w-xs">
                      <span className="text-slate-600 text-xs truncate block">{c.symptoms || '—'}</span>
                    </td>
                    <td className="table-cell max-w-xs">
                      <span className="text-slate-800 text-xs truncate block font-medium">{c.diagnosis || '—'}</span>
                    </td>
                    <td className="table-cell">
                      {c.followUpDate ? (
                        <span className="text-blue-600 text-xs font-medium">{formatDate(c.followUpDate)}</span>
                      ) : '—'}
                    </td>
                    <td className="table-cell">
                      <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded">
                        {(c as unknown as { prescriptions?: unknown[] }).prescriptions?.length || 0}
                      </span>
                    </td>
                    <td className="table-cell">
                      <Link href={`/appointments/${c.appointmentId}`} className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm font-medium">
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
    </DashboardLayout>
  );
}
