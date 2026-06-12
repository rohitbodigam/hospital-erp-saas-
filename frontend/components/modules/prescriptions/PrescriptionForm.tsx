'use client';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Plus, Trash2 } from 'lucide-react';

const prescriptionSchema = z.object({
  consultationId: z.string().min(1, 'Consultation is required'),
  patientId: z.string().min(1, 'Patient is required'),
  doctorId: z.string().min(1, 'Doctor is required'),
  notes: z.string().optional(),
  items: z.array(z.object({
    medicineName: z.string().min(1, 'Medicine name required'),
    dosage: z.string().min(1, 'Dosage required'),
    frequency: z.string().min(1, 'Frequency required'),
    duration: z.string().min(1, 'Duration required'),
    route: z.string().default('Oral'),
    notes: z.string().optional(),
  })).min(1, 'At least one medicine is required'),
});

type PrescriptionFormData = z.infer<typeof prescriptionSchema>;

interface PrescriptionFormProps {
  onSubmit: (data: Record<string, unknown>) => void;
  isLoading?: boolean;
  onCancel: () => void;
}

const ROUTES = ['Oral', 'IV', 'IM', 'Subcutaneous', 'Topical', 'Inhaled', 'Sublingual', 'Nasal'];
const FREQUENCIES = ['Once daily', 'Twice daily', 'Three times daily', 'Four times daily', 'Every 6 hours', 'Every 8 hours', 'As needed', 'At bedtime', 'With meals'];

export default function PrescriptionForm({ onSubmit, isLoading, onCancel }: PrescriptionFormProps) {
  const { register, control, handleSubmit, watch, formState: { errors } } = useForm<PrescriptionFormData>({
    resolver: zodResolver(prescriptionSchema),
    defaultValues: {
      items: [{ medicineName: '', dosage: '', frequency: 'Once daily', duration: '5 days', route: 'Oral' }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const { data: consultationData } = useQuery({
    queryKey: ['consultations-select'],
    queryFn: () => api.get('/api/consultations?limit=50').then(r => r.data),
  });

  const selectedConsultationId = watch('consultationId');

  const consultations = consultationData?.data?.consultations || [];
  const selectedConsultation = consultations.find((c: { id: string }) => c.id === selectedConsultationId);

  return (
    <form onSubmit={handleSubmit(onSubmit as (data: PrescriptionFormData) => void)} className="space-y-5">
      <div>
        <label className="label">Consultation *</label>
        <select
          {...register('consultationId')}
          className="input"
          onChange={(e) => {
            const c = consultations.find((c: { id: string }) => c.id === e.target.value);
            if (c) {
              (document.querySelector('[name="patientId"]') as HTMLInputElement).value = c.patientId;
              (document.querySelector('[name="doctorId"]') as HTMLInputElement).value = c.doctorId;
            }
          }}
        >
          <option value="">Select consultation</option>
          {consultations.map((c: { id: string; patientId: string; doctorId: string; patient?: { user: { firstName: string; lastName: string } }; diagnosis?: string; createdAt: string }) => (
            <option key={c.id} value={c.id}>
              {c.patient?.user.firstName} {c.patient?.user.lastName} — {c.diagnosis || 'No diagnosis'} ({new Date(c.createdAt).toLocaleDateString()})
            </option>
          ))}
        </select>
        {errors.consultationId && <p className="text-red-500 text-xs mt-1">{errors.consultationId.message}</p>}
      </div>

      <input type="hidden" {...register('patientId')} value={selectedConsultation?.patientId || ''} />
      <input type="hidden" {...register('doctorId')} value={selectedConsultation?.doctorId || ''} />

      {/* Medicine Items */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="label mb-0">Medications *</label>
          <button
            type="button"
            onClick={() => append({ medicineName: '', dosage: '', frequency: 'Once daily', duration: '5 days', route: 'Oral', notes: '' })}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Medicine
          </button>
        </div>

        <div className="space-y-4">
          {fields.map((field, index) => (
            <div key={field.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-slate-700">Medicine #{index + 1}</span>
                {fields.length > 1 && (
                  <button type="button" onClick={() => remove(index)} className="text-red-400 hover:text-red-600 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="label">Medicine Name *</label>
                  <input {...register(`items.${index}.medicineName`)} className="input" placeholder="e.g. Amoxicillin" />
                  {errors.items?.[index]?.medicineName && <p className="text-red-500 text-xs mt-1">{errors.items[index]?.medicineName?.message}</p>}
                </div>

                <div>
                  <label className="label">Dosage *</label>
                  <input {...register(`items.${index}.dosage`)} className="input" placeholder="e.g. 500mg" />
                </div>

                <div>
                  <label className="label">Route</label>
                  <select {...register(`items.${index}.route`)} className="input">
                    {ROUTES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>

                <div>
                  <label className="label">Frequency *</label>
                  <select {...register(`items.${index}.frequency`)} className="input">
                    {FREQUENCIES.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>

                <div>
                  <label className="label">Duration *</label>
                  <input {...register(`items.${index}.duration`)} className="input" placeholder="e.g. 5 days" />
                </div>

                <div className="col-span-2">
                  <label className="label">Notes (optional)</label>
                  <input {...register(`items.${index}.notes`)} className="input" placeholder="e.g. Take after meals" />
                </div>
              </div>
            </div>
          ))}
        </div>
        {errors.items && <p className="text-red-500 text-xs mt-1">At least one medicine is required</p>}
      </div>

      <div>
        <label className="label">Doctor's Instructions</label>
        <textarea {...register('notes')} className="input" rows={2} placeholder="Any special instructions or advice for the patient..." />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={isLoading} className="btn-primary disabled:opacity-60">
          {isLoading ? 'Creating...' : 'Create Prescription'}
        </button>
      </div>
    </form>
  );
}
