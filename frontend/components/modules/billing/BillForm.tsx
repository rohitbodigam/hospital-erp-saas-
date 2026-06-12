'use client';
import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Plus, Trash2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

const billSchema = z.object({
  patientId: z.string().min(1, 'Patient is required'),
  appointmentId: z.string().optional(),
  notes: z.string().optional(),
  discount: z.string().optional(),
  dueDate: z.string().optional(),
  items: z.array(z.object({
    description: z.string().min(1, 'Description required'),
    quantity: z.string().default('1'),
    unitPrice: z.string().min(1, 'Price required'),
  })).min(1, 'At least one item is required'),
});

type BillFormData = z.infer<typeof billSchema>;

interface BillFormProps {
  onSubmit: (data: Record<string, unknown>) => void;
  isLoading?: boolean;
  onCancel: () => void;
}

const COMMON_ITEMS = [
  'Consultation Fee', 'ECG', 'X-Ray', 'Blood Test', 'Urine Test',
  'Dressing', 'Injection', 'IV Infusion', 'Wound Care', 'Physiotherapy Session',
];

export default function BillForm({ onSubmit, isLoading, onCancel }: BillFormProps) {
  const { register, control, handleSubmit, watch, formState: { errors } } = useForm<BillFormData>({
    resolver: zodResolver(billSchema),
    defaultValues: { items: [{ description: '', quantity: '1', unitPrice: '' }], discount: '0' },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const items = watch('items');
  const discount = parseFloat(watch('discount') || '0') || 0;
  const subtotal = items.reduce((sum, item) => sum + (parseFloat(item.quantity) || 1) * (parseFloat(item.unitPrice) || 0), 0);
  const total = subtotal - discount;

  const { data: patientData } = useQuery({
    queryKey: ['patients-select'],
    queryFn: () => api.get('/api/patients?limit=100').then(r => r.data),
  });

  const patients = patientData?.data?.patients || [];

  const handleSubmitForm = (data: BillFormData) => {
    onSubmit({
      ...data,
      discount: parseFloat(data.discount || '0'),
      items: data.items.map(item => ({
        description: item.description,
        quantity: parseInt(item.quantity),
        unitPrice: parseFloat(item.unitPrice),
      })),
    });
  };

  return (
    <form onSubmit={handleSubmit(handleSubmitForm)} className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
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
          <label className="label">Due Date</label>
          <input {...register('dueDate')} type="date" className="input" />
        </div>
      </div>

      {/* Bill Items */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="label mb-0">Bill Items *</label>
          <button
            type="button"
            onClick={() => append({ description: '', quantity: '1', unitPrice: '' })}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Item
          </button>
        </div>

        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-header">Description</th>
                <th className="table-header w-20">Qty</th>
                <th className="table-header w-28">Unit Price (₹)</th>
                <th className="table-header w-24">Total</th>
                <th className="table-header w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {fields.map((field, index) => (
                <tr key={field.id}>
                  <td className="px-3 py-2">
                    <input
                      {...register(`items.${index}.description`)}
                      className="input text-sm py-1.5"
                      placeholder="Service description"
                      list={`items-${index}-suggestions`}
                    />
                    <datalist id={`items-${index}-suggestions`}>
                      {COMMON_ITEMS.map(item => <option key={item} value={item} />)}
                    </datalist>
                  </td>
                  <td className="px-3 py-2">
                    <input {...register(`items.${index}.quantity`)} type="number" min="1" className="input text-sm py-1.5 text-center" />
                  </td>
                  <td className="px-3 py-2">
                    <input {...register(`items.${index}.unitPrice`)} type="number" min="0" step="0.01" className="input text-sm py-1.5" placeholder="0.00" />
                  </td>
                  <td className="px-3 py-2 text-sm font-medium text-slate-900">
                    ₹{((parseFloat(items[index]?.quantity) || 1) * (parseFloat(items[index]?.unitPrice) || 0)).toLocaleString()}
                  </td>
                  <td className="px-3 py-2 text-center">
                    {fields.length > 1 && (
                      <button type="button" onClick={() => remove(index)} className="text-red-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {errors.items && <p className="text-red-500 text-xs mt-1">At least one item is required</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Notes</label>
          <textarea {...register('notes')} className="input" rows={2} placeholder="Any additional notes..." />
        </div>
        <div className="space-y-2">
          <div>
            <label className="label">Discount (₹)</label>
            <input {...register('discount')} type="number" min="0" step="0.01" className="input" placeholder="0" />
          </div>
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <div className="flex justify-between text-sm text-slate-600"><span>Subtotal:</span><span>{formatCurrency(subtotal)}</span></div>
            <div className="flex justify-between text-sm text-slate-600"><span>Discount:</span><span>-{formatCurrency(discount)}</span></div>
            <div className="flex justify-between font-bold text-base border-t border-slate-200 pt-1 mt-1"><span>Total:</span><span className="text-blue-600">{formatCurrency(total)}</span></div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={isLoading} className="btn-primary disabled:opacity-60">
          {isLoading ? 'Generating...' : 'Generate Bill'}
        </button>
      </div>
    </form>
  );
}
