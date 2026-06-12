'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const consultationSchema = z.object({
  appointmentId: z.string(),
  patientId: z.string(),
  doctorId: z.string(),
  symptoms: z.string().optional(),
  diagnosis: z.string().optional(),
  clinicalNotes: z.string().optional(),
  temperature: z.string().optional(),
  bloodPressure: z.string().optional(),
  pulse: z.string().optional(),
  weight: z.string().optional(),
  height: z.string().optional(),
  followUpDate: z.string().optional(),
});

type ConsultationFormData = z.infer<typeof consultationSchema>;

interface ConsultationFormProps {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  onSubmit: (data: Record<string, unknown>) => void;
  isLoading?: boolean;
  onCancel: () => void;
}

export default function ConsultationForm({
  appointmentId, patientId, doctorId, onSubmit, isLoading, onCancel
}: ConsultationFormProps) {
  const { register, handleSubmit } = useForm<ConsultationFormData>({
    resolver: zodResolver(consultationSchema),
    defaultValues: { appointmentId, patientId, doctorId },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit as (data: ConsultationFormData) => void)} className="space-y-5">
      <input type="hidden" {...register('appointmentId')} />
      <input type="hidden" {...register('patientId')} />
      <input type="hidden" {...register('doctorId')} />

      {/* Vitals */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">Vitals</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div>
            <label className="label">Temp (°C)</label>
            <input {...register('temperature')} className="input" placeholder="37.0" type="number" step="0.1" />
          </div>
          <div>
            <label className="label">Blood Pressure</label>
            <input {...register('bloodPressure')} className="input" placeholder="120/80" />
          </div>
          <div>
            <label className="label">Pulse (bpm)</label>
            <input {...register('pulse')} className="input" placeholder="72" type="number" />
          </div>
          <div>
            <label className="label">Weight (kg)</label>
            <input {...register('weight')} className="input" placeholder="70" type="number" step="0.1" />
          </div>
          <div>
            <label className="label">Height (cm)</label>
            <input {...register('height')} className="input" placeholder="170" type="number" step="0.1" />
          </div>
        </div>
      </div>

      {/* Clinical Details */}
      <div>
        <label className="label">Symptoms / Chief Complaint</label>
        <textarea {...register('symptoms')} className="input" rows={3} placeholder="Describe patient's symptoms and chief complaint..." />
      </div>

      <div>
        <label className="label">Diagnosis</label>
        <textarea {...register('diagnosis')} className="input" rows={3} placeholder="Clinical diagnosis and assessment..." />
      </div>

      <div>
        <label className="label">Clinical Notes</label>
        <textarea {...register('clinicalNotes')} className="input" rows={3} placeholder="Additional clinical notes, examination findings, lab references..." />
      </div>

      <div>
        <label className="label">Follow-up Date</label>
        <input {...register('followUpDate')} type="date" className="input" />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={isLoading} className="btn-primary disabled:opacity-60">
          {isLoading ? 'Saving...' : 'Save Consultation'}
        </button>
      </div>
    </form>
  );
}
