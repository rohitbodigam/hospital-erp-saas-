'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import DashboardLayout from '@/components/layout/DashboardLayout';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import StatusBadge from '@/components/ui/StatusBadge';
import { formatDate, formatCurrency } from '@/lib/utils';
import { ArrowLeft, Printer, Heart, CreditCard } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Bill } from '@/types';
import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

interface PaymentFormData {
  amount: string;
  method: string;
  transactionId: string;
  notes: string;
}

export default function BillDetailPage() {
  const { id } = useParams() as { id: string };
  const queryClient = useQueryClient();
  const [showPayment, setShowPayment] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['bill', id],
    queryFn: () => api.get(`/api/bills/${id}`).then(r => r.data),
    enabled: !!id,
  });

  const paymentMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => api.post(`/api/bills/${id}/pay`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bill', id] });
      setShowPayment(false);
      toast.success('Payment recorded!');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message || 'Failed to record payment');
    },
  });

  const { register, handleSubmit, reset } = useForm<PaymentFormData>({
    defaultValues: { method: 'CASH', transactionId: '', notes: '' },
  });

  const bill: Bill = data?.data;
  const remaining = bill ? Number(bill.totalAmount) - Number(bill.paidAmount) : 0;

  if (isLoading) return <DashboardLayout><LoadingSpinner size="lg" /></DashboardLayout>;
  if (!bill) return <DashboardLayout><div className="text-center py-16 text-slate-400">Bill not found</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="mb-4 flex items-center justify-between no-print">
        <Link href="/billing" className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-700 text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Billing
        </Link>
        <div className="flex gap-2">
          {['PENDING', 'PARTIALLY_PAID'].includes(bill.status) && (
            <button onClick={() => { setShowPayment(true); reset({ amount: remaining.toString(), method: 'CASH', transactionId: '', notes: '' }); }} className="btn-primary">
              <CreditCard className="w-4 h-4" /> Record Payment
            </button>
          )}
          <button onClick={() => window.print()} className="btn-secondary">
            <Printer className="w-4 h-4" /> Print Invoice
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto">
        <div className="card">
          {/* Invoice Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-teal-500 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" fill="white" />
              </div>
              <div>
                <div className="text-lg font-bold text-slate-900">MedCore ERP Hospital</div>
                <div className="text-xs text-slate-500">Tax Invoice</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono font-bold text-slate-900">{bill.billNumber}</div>
              <div className="text-xs text-slate-500">{formatDate(bill.generatedAt)}</div>
              <StatusBadge status={bill.status} />
            </div>
          </div>

          {/* Patient Info */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Billed To</div>
              <div className="font-bold text-slate-900">{bill.patient?.user.firstName} {bill.patient?.user.lastName}</div>
              <div className="text-sm text-slate-600">{bill.patient?.user.email}</div>
              <div className="text-sm text-slate-600">{bill.patient?.user.phone}</div>
            </div>
            {bill.dueDate && (
              <div className="text-right">
                <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Due Date</div>
                <div className="font-semibold text-red-600">{formatDate(bill.dueDate)}</div>
              </div>
            )}
          </div>

          {/* Items Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden mb-6">
            <table className="w-full">
              <thead className="bg-slate-800 text-white">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-semibold">Description</th>
                  <th className="px-4 py-2 text-center text-xs font-semibold">Qty</th>
                  <th className="px-4 py-2 text-right text-xs font-semibold">Unit Price</th>
                  <th className="px-4 py-2 text-right text-xs font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {bill.items.map((item, i) => (
                  <tr key={item.id} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    <td className="px-4 py-3 text-sm text-slate-800">{item.description}</td>
                    <td className="px-4 py-3 text-sm text-center text-slate-600">{item.quantity}</td>
                    <td className="px-4 py-3 text-sm text-right text-slate-600">{formatCurrency(item.unitPrice)}</td>
                    <td className="px-4 py-3 text-sm text-right font-medium text-slate-900">{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-6">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm text-slate-600">
                <span>Subtotal</span>
                <span>{formatCurrency(Number(bill.totalAmount) + Number(bill.discount))}</span>
              </div>
              {Number(bill.discount) > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount</span>
                  <span>-{formatCurrency(bill.discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base border-t border-slate-200 pt-2">
                <span>Total</span>
                <span>{formatCurrency(bill.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-sm text-green-600">
                <span>Amount Paid</span>
                <span>{formatCurrency(bill.paidAmount)}</span>
              </div>
              <div className="flex justify-between font-bold text-red-600 border-t border-slate-200 pt-2">
                <span>Balance Due</span>
                <span>{formatCurrency(remaining)}</span>
              </div>
            </div>
          </div>

          {/* Payment History */}
          {bill.payments.length > 0 && (
            <div className="mb-4">
              <h3 className="font-semibold text-slate-900 mb-2 text-sm">Payment History</h3>
              <div className="space-y-2">
                {bill.payments.map(payment => (
                  <div key={payment.id} className="flex items-center justify-between p-2 bg-green-50 rounded-lg text-sm">
                    <div>
                      <span className="font-medium text-green-800">{formatCurrency(payment.amount)}</span>
                      <span className="text-green-600 ml-2">via {payment.method}</span>
                      {payment.transactionId && <span className="text-green-500 ml-2">#{payment.transactionId}</span>}
                    </div>
                    <span className="text-xs text-green-600">{formatDate(payment.paidAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {bill.notes && (
            <div className="p-3 bg-slate-50 rounded-lg text-sm text-slate-600">
              <strong>Notes:</strong> {bill.notes}
            </div>
          )}
        </div>
      </div>

      {/* Payment Modal */}
      <Modal isOpen={showPayment} onClose={() => setShowPayment(false)} title="Record Payment" size="sm">
        <form onSubmit={handleSubmit((data) => paymentMutation.mutate({ ...data, amount: parseFloat(data.amount) }))} className="space-y-4">
          <div>
            <label className="label">Amount (₹) *</label>
            <input {...register('amount')} type="number" min="0.01" step="0.01" className="input" />
          </div>
          <div>
            <label className="label">Payment Method *</label>
            <select {...register('method')} className="input">
              {['CASH', 'CARD', 'ONLINE', 'INSURANCE'].map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Transaction ID</label>
            <input {...register('transactionId')} className="input" placeholder="Optional reference" />
          </div>
          <div>
            <label className="label">Notes</label>
            <input {...register('notes')} className="input" placeholder="Optional notes" />
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowPayment(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={paymentMutation.isPending} className="btn-primary disabled:opacity-60">
              {paymentMutation.isPending ? 'Processing...' : 'Confirm Payment'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
