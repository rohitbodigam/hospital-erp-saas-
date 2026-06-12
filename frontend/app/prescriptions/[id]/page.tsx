'use client';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import DashboardLayout from '@/components/layout/DashboardLayout';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatDate } from '@/lib/utils';
import { ArrowLeft, Printer, Pill, Heart } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Prescription } from '@/types';

export default function PrescriptionDetailPage() {
  const { id } = useParams() as { id: string };

  const { data, isLoading } = useQuery({
    queryKey: ['prescription', id],
    queryFn: () => api.get(`/api/prescriptions/${id}`).then(r => r.data),
    enabled: !!id,
  });

  const rx: Prescription = data?.data;

  if (isLoading) return <DashboardLayout><LoadingSpinner size="lg" /></DashboardLayout>;
  if (!rx) return <DashboardLayout><div className="text-center py-16 text-slate-400">Prescription not found</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="mb-4 flex items-center justify-between no-print">
        <Link href="/prescriptions" className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-700 text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Prescriptions
        </Link>
        <button
          onClick={() => window.print()}
          className="btn-secondary"
        >
          <Printer className="w-4 h-4" /> Print Prescription
        </button>
      </div>

      {/* Printable Prescription */}
      <div className="max-w-2xl mx-auto">
        <div className="card" id="prescription-print">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-teal-500 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" fill="white" />
              </div>
              <div>
                <div className="text-lg font-bold text-slate-900">MedCore ERP Hospital</div>
                <div className="text-xs text-slate-500">Healthcare Management System</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">Prescription Date</div>
              <div className="font-semibold text-slate-900">{formatDate(rx.issuedAt)}</div>
            </div>
          </div>

          {/* Doctor Info */}
          <div className="flex items-start justify-between mb-6 p-3 bg-blue-50 rounded-lg">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase">Prescribing Doctor</div>
              <div className="font-bold text-slate-900 text-lg">Dr. {rx.doctor?.user.firstName} {rx.doctor?.user.lastName}</div>
              <div className="text-sm text-blue-700">{(rx.doctor as unknown as { department?: { name: string } })?.department?.name} • License: {(rx.doctor as unknown as { licenseNumber?: string })?.licenseNumber}</div>
            </div>
          </div>

          {/* Patient Info */}
          <div className="mb-6 p-3 bg-slate-50 rounded-lg">
            <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Patient Details</div>
            <div className="font-semibold text-slate-900">{rx.patient?.user.firstName} {rx.patient?.user.lastName}</div>
            <div className="text-sm text-slate-600">{rx.patient?.user.email} • {rx.patient?.user.phone}</div>
            {(rx.consultation as unknown as { diagnosis?: string })?.diagnosis && (
              <div className="mt-2">
                <span className="text-xs font-semibold text-slate-500 uppercase">Diagnosis: </span>
                <span className="text-sm text-slate-800">{(rx.consultation as unknown as { diagnosis?: string })?.diagnosis}</span>
              </div>
            )}
          </div>

          {/* Rx Symbol */}
          <div className="flex items-center gap-2 mb-4">
            <Pill className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Prescribed Medications</h2>
          </div>

          {/* Medicines Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden mb-4">
            <table className="w-full">
              <thead className="bg-slate-800 text-white">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-semibold">#</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold">Medicine</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold">Dosage</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold">Frequency</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold">Duration</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold">Route</th>
                </tr>
              </thead>
              <tbody>
                {rx.items.map((item, i) => (
                  <tr key={item.id} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    <td className="px-4 py-3 text-sm font-bold text-blue-600">{i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{item.medicineName}</div>
                      {item.notes && <div className="text-xs text-slate-500">{item.notes}</div>}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-700">{item.dosage}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{item.frequency}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{item.duration}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{item.route}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Notes */}
          {rx.notes && (
            <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg mb-4">
              <div className="text-xs font-semibold text-amber-700 uppercase mb-1">Doctor's Notes</div>
              <p className="text-sm text-amber-900">{rx.notes}</p>
            </div>
          )}

          {/* Footer */}
          <div className="border-t border-slate-200 pt-4 flex items-end justify-between mt-4">
            <div className="text-xs text-slate-400">
              This is a computer-generated prescription from MedCore ERP.
            </div>
            <div className="text-center">
              <div className="w-32 border-t border-slate-400 mb-1" />
              <div className="text-xs text-slate-500">Doctor's Signature</div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
