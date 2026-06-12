'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

const treatmentSchema = z.object({
  patientId: z.string().min(1, 'Patient is required'),
  doctorId: z.string().min(1, 'Doctor is required'),
  title: z.string().min(2, 'Title is required'),
  description: z.string().optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional(),
  notes: z.string().optional(),
  followUpAt: z.string().optional(),
});

type TreatmentFormData = z.infer<typeof treatmentSchema>;

interface TreatmentFormProps {
  onSubmit: (data: Record<string, unknown>) => void;
  isLoading?: boolean;
  onCancel: () => void;
}

export default function TreatmentForm({ onSubmit, isLoading, onCancel }: TreatmentFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<TreatmentFormData>({
    resolver: zodResolver(treatmentSchema),
    defaultValues: { startDate: new Date().toISOString().split('T')[0] },
  });

  const { data: patientData } = useQuery({
    queryKey: ['patients-select'],
    queryFn: () => api.get('/api/patients?limit=100').then(r => r.data),
  });

  const { data: doctorData } = useQuery({
    queryKey: ['doctors-select'],
    queryFn: () => api.get('/api/doctors').then(r => r.data),
  });

  const patients = patientData?.data?.patients || [];
  const doctors = doctorData?.data || [];

  return (
    <form onSubmit={handleSubmit(onSubmit as (data: TreatmentFormData) => void)} className="space-y-4">
      <div>
        <label className="label">Patient *</label>
        <select {...register('patientId')} className="input">
          <option value="">Select patient</option>
          {patients.map((p: { id: string; patientUid: string; user: { firstName: string; lastName: string } }) => (
            <option key={p.id} value={p.id}>{p.user.firstName} {p.user.lastName} ({p.patientUid})</option>
          ))}
        </select>
        {errors.patientId && <p className="text-red-500 text-xs mt-1">{errors.patientId.message}</p>}
      </div>

      <div>
        <label className="label">Doctor *</label>
        <select {...register('doctorId')} className="input">
          <option value="">Select doctor</option>
          {doctors.map((d: { id: string; specialization: string; user: { firstName: string; lastName: string } }) => (
            <option key={d.id} value={d.id}>Dr. {d.user.firstName} {d.user.lastName} — {d.specialization}</option>
          ))}
        </select>
        {errors.doctorId && <p className="text-red-500 text-xs mt-1">{errors.doctorId.message}</p>}
      </div>

      <div>
        <label className="label">Treatment Title *</label>
        <input {...register('title')} className="input" placeholder="e.g. Cardiac Monitoring Program" />
        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
      </div>

      <div>
        <label className="label">Description</label>
        <textarea {...register('description')} className="input" rows={3} placeholder="Describe the treatment plan in detail..." />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Start Date *</label>
          <input {...register('startDate')} type="date" className="input" />
          {errors.startDate && <p className="text-red-500 text-xs mt-1">{errors.startDate.message}</p>}
        </div>
        <div>
          <label className="label">Expected End Date</label>
          <input {...register('endDate')} type="date" className="input" />
        </div>
      </div>

      <div>
        <label className="label">Follow-up Date</label>
        <input {...register('followUpAt')} type="date" className="input" />
      </div>

      <div>
        <label className="label">Notes</label>
        <textarea {...register('notes')} className="input" rows={2} placeholder="Current status, progress notes, special instructions..." />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={isLoading} className="btn-primary disabled:opacity-60">
          {isLoading ? 'Creating...' : 'Create Treatment Plan'}
        </button>
      </div>
    </form>
  );
}
