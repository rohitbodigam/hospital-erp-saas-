'use client';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';

const appointmentSchema = z.object({
  patientId: z.string().min(1, 'Patient is required'),
  doctorId: z.string().min(1, 'Doctor is required'),
  departmentId: z.string().min(1, 'Department is required'),
  scheduledAt: z.string().min(1, 'Date and time are required'),
  duration: z.string().optional(),
  reason: z.string().optional(),
  notes: z.string().optional(),
});

type AppointmentFormData = z.infer<typeof appointmentSchema>;

interface AppointmentFormProps {
  onSubmit: (data: Record<string, unknown>) => void;
  isLoading?: boolean;
  onCancel: () => void;
}

export default function AppointmentForm({ onSubmit, isLoading, onCancel }: AppointmentFormProps) {
  const { register, handleSubmit, watch, formState: { errors } } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: { duration: '30' },
  });

  const selectedDeptId = watch('departmentId');

  const { data: deptData } = useQuery({
    queryKey: ['departments-list'],
    queryFn: () => api.get('/api/departments').then(r => r.data),
  });

  const { data: doctorData } = useQuery({
    queryKey: ['doctors-by-dept', selectedDeptId],
    queryFn: () => api.get(`/api/doctors?departmentId=${selectedDeptId}`).then(r => r.data),
    enabled: !!selectedDeptId,
  });

  const { data: patientData } = useQuery({
    queryKey: ['patients-select'],
    queryFn: () => api.get('/api/patients?limit=100').then(r => r.data),
  });

  const departments = deptData?.data || [];
  const doctors = doctorData?.data || [];
  const patients = patientData?.data?.patients || [];

  return (
    <form onSubmit={handleSubmit(onSubmit as (data: AppointmentFormData) => void)} className="space-y-5">
      <div>
        <label className="label">Patient *</label>
        <select {...register('patientId')} className="input" id="appt-patient">
          <option value="">Select patient</option>
          {patients.map((p: { id: string; patientUid: string; user: { firstName: string; lastName: string } }) => (
            <option key={p.id} value={p.id}>{p.user.firstName} {p.user.lastName} ({p.patientUid})</option>
          ))}
        </select>
        {errors.patientId && <p className="text-red-500 text-xs mt-1">{errors.patientId.message}</p>}
      </div>

      <div>
        <label className="label">Department *</label>
        <select {...register('departmentId')} className="input" id="appt-dept">
          <option value="">Select department</option>
          {departments.map((d: { id: string; name: string }) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        {errors.departmentId && <p className="text-red-500 text-xs mt-1">{errors.departmentId.message}</p>}
      </div>

      <div>
        <label className="label">Doctor *</label>
        <select {...register('doctorId')} className="input" id="appt-doctor" disabled={!selectedDeptId}>
          <option value="">Select doctor</option>
          {doctors.map((d: { id: string; specialization: string; consultFee: number; user: { firstName: string; lastName: string } }) => (
            <option key={d.id} value={d.id}>
              Dr. {d.user.firstName} {d.user.lastName} — {d.specialization} (₹{d.consultFee})
            </option>
          ))}
        </select>
        {errors.doctorId && <p className="text-red-500 text-xs mt-1">{errors.doctorId.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Date & Time *</label>
          <input
            {...register('scheduledAt')}
            type="datetime-local"
            className="input"
            id="appt-datetime"
            min={new Date().toISOString().slice(0, 16)}
          />
          {errors.scheduledAt && <p className="text-red-500 text-xs mt-1">{errors.scheduledAt.message}</p>}
        </div>
        <div>
          <label className="label">Duration (minutes)</label>
          <select {...register('duration')} className="input">
            <option value="15">15 min</option>
            <option value="30">30 min</option>
            <option value="45">45 min</option>
            <option value="60">60 min</option>
          </select>
        </div>
      </div>

      <div>
        <label className="label">Reason for Visit</label>
        <input {...register('reason')} className="input" placeholder="Brief reason for appointment" />
      </div>

      <div>
        <label className="label">Additional Notes</label>
        <textarea {...register('notes')} className="input" rows={2} placeholder="Any additional information" />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={isLoading} className="btn-primary disabled:opacity-60">
          {isLoading ? 'Booking...' : 'Book Appointment'}
        </button>
      </div>
    </form>
  );
}
