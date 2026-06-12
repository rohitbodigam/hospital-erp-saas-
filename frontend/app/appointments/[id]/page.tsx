'use client';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import DashboardLayout from '@/components/layout/DashboardLayout';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import StatusBadge from '@/components/ui/StatusBadge';
import { formatDateTime, formatDate } from '@/lib/utils';
import { ArrowLeft, Calendar, Stethoscope, Pill, Receipt, User } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import ConsultationForm from '@/components/modules/consultations/ConsultationForm';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function AppointmentDetailPage() {
  const { id } = useParams() as { id: string };
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showConsultation, setShowConsultation] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['appointment', id],
    queryFn: () => api.get(`/api/appointments/${id}`).then(r => r.data),
    enabled: !!id,
  });

  const consultationMutation = useMutation({
    mutationFn: (formData: Record<string, unknown>) => api.post('/api/consultations', formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointment', id] });
      setShowConsultation(false);
      toast.success('Consultation created!');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message || 'Failed to create consultation');
    },
  });

  const appt = data?.data;

  if (isLoading) return <DashboardLayout><LoadingSpinner size="lg" /></DashboardLayout>;
  if (!appt) return <DashboardLayout><div className="text-center py-16 text-slate-400">Appointment not found</div></DashboardLayout>;

  const canAddConsultation = ['DOCTOR', 'ADMIN'].includes(user?.role || '') && !appt.consultation;

  return (
    <DashboardLayout>
      <div className="mb-6">
        <Link href="/appointments" className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-700 text-sm mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Appointments
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Appointment Details</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="font-bold text-blue-600 text-lg">Token #{appt.tokenNumber}</span>
              <StatusBadge status={appt.status} />
            </div>
          </div>
          {canAddConsultation && (
            <button onClick={() => setShowConsultation(true)} className="btn-primary">
              <Stethoscope className="w-4 h-4" /> Start Consultation
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appointment Info */}
        <div className="card">
          <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2"><Calendar className="w-4 h-4" /> Appointment Info</h3>
          <dl className="space-y-3">
            <div className="flex justify-between"><dt className="text-sm text-slate-500">Scheduled At</dt><dd className="text-sm font-medium">{formatDateTime(appt.scheduledAt)}</dd></div>
            <div className="flex justify-between"><dt className="text-sm text-slate-500">Duration</dt><dd className="text-sm font-medium">{appt.duration} minutes</dd></div>
            <div className="flex justify-between"><dt className="text-sm text-slate-500">Department</dt><dd className="text-sm font-medium">{appt.department?.name}</dd></div>
            <div className="flex justify-between"><dt className="text-sm text-slate-500">Reason</dt><dd className="text-sm font-medium text-right max-w-xs">{appt.reason || '—'}</dd></div>
            {appt.notes && <div><dt className="text-sm text-slate-500">Notes</dt><dd className="text-sm mt-1 p-2 bg-slate-50 rounded">{appt.notes}</dd></div>}
          </dl>
        </div>

        {/* Patient & Doctor */}
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2"><User className="w-4 h-4" /> Patient</h3>
            <Link href={`/patients/${appt.patientId}`} className="flex items-center gap-3 hover:bg-slate-50 rounded-lg p-2 -mx-2 transition-colors">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-teal-400 rounded-full flex items-center justify-center text-white font-bold">
                {appt.patient?.user.firstName?.[0]}{appt.patient?.user.lastName?.[0]}
              </div>
              <div>
                <div className="font-medium text-slate-900">{appt.patient?.user.firstName} {appt.patient?.user.lastName}</div>
                <div className="text-xs text-slate-500">{appt.patient?.user.phone}</div>
              </div>
            </Link>
          </div>

          <div className="card">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2"><Stethoscope className="w-4 h-4" /> Doctor</h3>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                {appt.doctor?.user.firstName?.[0]}{appt.doctor?.user.lastName?.[0]}
              </div>
              <div>
                <div className="font-medium text-slate-900">Dr. {appt.doctor?.user.firstName} {appt.doctor?.user.lastName}</div>
                <div className="text-xs text-slate-500">{appt.doctor?.department?.name} • {appt.doctor?.specialization}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Consultation */}
        {appt.consultation && (
          <div className="card lg:col-span-2">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2"><Stethoscope className="w-4 h-4" /> Consultation Record</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4 p-3 bg-slate-50 rounded-lg">
              {[
                { label: 'Temperature', value: appt.consultation.temperature ? `${appt.consultation.temperature}°C` : '—' },
                { label: 'Blood Pressure', value: appt.consultation.bloodPressure || '—' },
                { label: 'Pulse', value: appt.consultation.pulse ? `${appt.consultation.pulse} bpm` : '—' },
                { label: 'Weight', value: appt.consultation.weight ? `${appt.consultation.weight} kg` : '—' },
                { label: 'Height', value: appt.consultation.height ? `${appt.consultation.height} cm` : '—' },
              ].map(({ label, value }) => (
                <div key={label} className="text-center">
                  <div className="text-xs text-slate-500">{label}</div>
                  <div className="font-semibold text-slate-900">{value}</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1 uppercase">Symptoms</div>
                <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg">{appt.consultation.symptoms || 'Not recorded'}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1 uppercase">Diagnosis</div>
                <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg">{appt.consultation.diagnosis || 'Not recorded'}</p>
              </div>
              {appt.consultation.clinicalNotes && (
                <div className="md:col-span-2">
                  <div className="text-xs font-semibold text-slate-500 mb-1 uppercase">Clinical Notes</div>
                  <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg">{appt.consultation.clinicalNotes}</p>
                </div>
              )}
              {appt.consultation.followUpDate && (
                <div>
                  <div className="text-xs font-semibold text-slate-500 mb-1 uppercase">Follow-up Date</div>
                  <p className="text-sm font-medium text-blue-600">{formatDate(appt.consultation.followUpDate)}</p>
                </div>
              )}
            </div>

            {/* Prescriptions from consultation */}
            {appt.consultation.prescriptions?.length > 0 && (
              <div className="mt-4">
                <div className="flex items-center gap-2 mb-2">
                  <Pill className="w-4 h-4 text-green-600" />
                  <h4 className="font-medium text-slate-900">Prescriptions</h4>
                </div>
                {appt.consultation.prescriptions.map((rx: { id: string; items: { id: string; medicineName: string; dosage: string; frequency: string; duration: string; route: string; notes?: string }[] }) => (
                  <div key={rx.id} className="border border-slate-200 rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="table-header">Medicine</th>
                          <th className="table-header">Dosage</th>
                          <th className="table-header">Frequency</th>
                          <th className="table-header">Duration</th>
                          <th className="table-header">Route</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rx.items.map(item => (
                          <tr key={item.id} className="border-t border-slate-100">
                            <td className="table-cell font-medium">{item.medicineName}</td>
                            <td className="table-cell">{item.dosage}</td>
                            <td className="table-cell">{item.frequency}</td>
                            <td className="table-cell">{item.duration}</td>
                            <td className="table-cell">{item.route}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bill */}
        {appt.bill && (
          <div className="card lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2"><Receipt className="w-4 h-4" /> Bill</h3>
              <Link href={`/billing/${appt.bill.id}`} className="text-sm text-blue-600 hover:text-blue-700 font-medium">View full bill →</Link>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <span className="font-mono text-sm">{appt.bill.billNumber}</span>
              <div className="flex items-center gap-4">
                <span className="font-bold text-lg">₹{Number(appt.bill.totalAmount).toLocaleString()}</span>
                <StatusBadge status={appt.bill.status} />
              </div>
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={showConsultation} onClose={() => setShowConsultation(false)} title="Create Consultation Record" size="xl">
        <ConsultationForm
          appointmentId={appt.id}
          patientId={appt.patientId}
          doctorId={appt.doctorId}
          onSubmit={(data) => consultationMutation.mutate(data)}
          isLoading={consultationMutation.isPending}
          onCancel={() => setShowConsultation(false)}
        />
      </Modal>
    </DashboardLayout>
  );
}
