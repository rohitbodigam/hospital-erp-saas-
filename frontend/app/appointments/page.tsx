'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/ui/PageHeader';
import StatusBadge from '@/components/ui/StatusBadge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import Modal from '@/components/ui/Modal';
import { Calendar, Plus, Search, Eye, Filter } from 'lucide-react';
import { Appointment, Doctor, Department } from '@/types';
import { formatDateTime } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

const appointmentSchema = z.object({
  patientId: z.string().min(1, 'Patient required'),
  doctorId: z.string().min(1, 'Doctor required'),
  departmentId: z.string().min(1, 'Department required'),
  scheduledAt: z.string().min(1, 'Date & time required'),
  duration: z.coerce.number().min(15).max(120),
  reason: z.string().optional(),
  notes: z.string().optional(),
});

type AppointmentForm = z.infer<typeof appointmentSchema>;

export default function AppointmentsPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['appointments', page, search, statusFilter],
    queryFn: () => api.get(`/api/appointments?page=${page}&limit=10&search=${search}&status=${statusFilter}`).then(r => r.data),
  });

  const { data: doctorsData } = useQuery({
    queryKey: ['doctors-select'],
    queryFn: () => api.get('/api/doctors?limit=100').then(r => r.data),
    enabled: showModal,
  });

  const { data: deptsData } = useQuery({
    queryKey: ['departments-select'],
    queryFn: () => api.get('/api/departments?limit=100').then(r => r.data),
    enabled: showModal,
  });

  const { data: patientsData } = useQuery({
    queryKey: ['patients-select'],
    queryFn: () => api.get('/api/patients?limit=100').then(r => r.data),
    enabled: showModal,
  });

  const appointments: Appointment[] = (data as { data?: { appointments?: Appointment[] } })?.data?.appointments || [];
  const total: number = (data as { data?: { total?: number } })?.data?.total || 0;
  const doctors: Doctor[] = (doctorsData as { data?: { doctors?: Doctor[] } })?.data?.doctors || [];
  const departments: Department[] = (deptsData as { data?: { departments?: Department[] } })?.data?.departments || [];
  const patientsList = (patientsData as { data?: { patients?: { id: string; patientUid: string; user?: { firstName: string; lastName: string } }[] } })?.data?.patients || [];

  const { register, handleSubmit, reset, formState: { errors } } = useForm<AppointmentForm>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: { duration: 30 },
  });

  const mutation = useMutation({
    mutationFn: (body: AppointmentForm) => api.post('/api/appointments', body),
    onSuccess: () => {
      toast.success('Appointment scheduled!');
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      setShowModal(false);
      reset();
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Failed to schedule appointment');
    },
  });

  const canCreate = ['ADMIN', 'RECEPTIONIST'].includes(user?.role || '');

  return (
    <DashboardLayout>
      <PageHeader
        title="Appointments"
        subtitle={`${total} total appointments`}
        actions={canCreate ? (
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Schedule Appointment
          </button>
        ) : undefined}
      />

      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input className="input pl-9" placeholder="Search appointments..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select className="input w-auto" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
              <option value="">All Status</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="NO_SHOW">No Show</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        {isLoading ? (
          <LoadingSpinner />
        ) : appointments.length === 0 ? (
          <EmptyState icon={Calendar} title="No appointments found" description="Schedule an appointment to get started." action={canCreate ? { label: 'Schedule Appointment', onClick: () => setShowModal(true) } : undefined} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="table-header">Token</th>
                  <th className="table-header">Patient</th>
                  <th className="table-header">Doctor</th>
                  <th className="table-header">Department</th>
                  <th className="table-header">Scheduled At</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {appointments.map(appt => (
                  <tr key={appt.id} className="hover:bg-slate-50 transition-colors">
                    <td className="table-cell"><span className="font-bold text-blue-600">#{appt.tokenNumber}</span></td>
                    <td className="table-cell">
                      <div className="font-medium">{appt.patient?.user.firstName} {appt.patient?.user.lastName}</div>
                      <div className="text-xs text-slate-400">{appt.patient?.patientUid}</div>
                    </td>
                    <td className="table-cell">Dr. {appt.doctor?.user.firstName} {appt.doctor?.user.lastName}</td>
                    <td className="table-cell text-slate-500">{appt.department?.name}</td>
                    <td className="table-cell">{formatDateTime(appt.scheduledAt)}</td>
                    <td className="table-cell"><StatusBadge status={appt.status} /></td>
                    <td className="table-cell">
                      <Link href={`/appointments/${appt.id}`} className="btn-secondary text-xs px-2 py-1">
                        <Eye className="w-3 h-3" /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {total > 10 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-slate-500">Showing {appointments.length} of {total}</p>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">Prev</button>
            <button onClick={() => setPage(p => p + 1)} disabled={appointments.length < 10} className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">Next</button>
          </div>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); reset(); }} title="Schedule Appointment" size="lg">
        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-4">
          <div>
            <label className="label">Patient *</label>
            <select {...register('patientId')} className="input">
              <option value="">Select patient</option>
              {patientsList.map((p) => (
                <option key={p.id} value={p.id}>{p.user?.firstName} {p.user?.lastName} ({p.patientUid})</option>
              ))}
            </select>
            {errors.patientId && <p className="text-red-500 text-xs mt-1">{errors.patientId.message}</p>}
          </div>
          <div>
            <label className="label">Department *</label>
            <select {...register('departmentId')} className="input">
              <option value="">Select department</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            {errors.departmentId && <p className="text-red-500 text-xs mt-1">{errors.departmentId.message}</p>}
          </div>
          <div>
            <label className="label">Doctor *</label>
            <select {...register('doctorId')} className="input">
              <option value="">Select doctor</option>
              {doctors.map(d => (
                <option key={d.id} value={d.id}>Dr. {d.user?.firstName} {d.user?.lastName} - {d.specialization}</option>
              ))}
            </select>
            {errors.doctorId && <p className="text-red-500 text-xs mt-1">{errors.doctorId.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Date & Time *</label>
              <input {...register('scheduledAt')} type="datetime-local" className="input" />
              {errors.scheduledAt && <p className="text-red-500 text-xs mt-1">{errors.scheduledAt.message}</p>}
            </div>
            <div>
              <label className="label">Duration (minutes)</label>
              <select {...register('duration')} className="input">
                <option value={15}>15 min</option>
                <option value={30}>30 min</option>
                <option value={45}>45 min</option>
                <option value={60}>60 min</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Reason for Visit</label>
            <input {...register('reason')} className="input" placeholder="Brief reason..." />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea {...register('notes')} className="input min-h-[80px]" placeholder="Additional notes..." />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1">
              {mutation.isPending ? 'Scheduling...' : 'Schedule Appointment'}
            </button>
            <button type="button" onClick={() => { setShowModal(false); reset(); }} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
