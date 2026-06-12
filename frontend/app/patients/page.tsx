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
import { Users, Plus, Search, Eye, Phone, Mail } from 'lucide-react';
import { Patient } from '@/types';
import { formatDate, getAgeFromDOB } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import Link from 'next/link';

const patientSchema = z.object({
  firstName: z.string().min(2, 'First name required'),
  lastName: z.string().min(2, 'Last name required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(10, 'Valid phone required'),
  password: z.string().min(6, 'Min 6 characters'),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  bloodGroup: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  emergencyContact: z.string().optional(),
  emergencyName: z.string().optional(),
  allergies: z.string().optional(),
});

type PatientForm = z.infer<typeof patientSchema>;

export default function PatientsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['patients', page, search],
    queryFn: () => api.get(`/api/patients?page=${page}&limit=10&search=${search}`).then(r => r.data),
  });

  const patients: Patient[] = (data as { data?: { patients?: Patient[] } })?.data?.patients || [];
  const total: number = (data as { data?: { total?: number } })?.data?.total || 0;

  const { register, handleSubmit, reset, formState: { errors } } = useForm<PatientForm>({
    resolver: zodResolver(patientSchema),
  });

  const mutation = useMutation({
    mutationFn: (body: PatientForm) => api.post('/api/patients', body),
    onSuccess: () => {
      toast.success('Patient registered successfully!');
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      setShowModal(false);
      reset();
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Failed to register patient');
    },
  });

  return (
    <DashboardLayout>
      <PageHeader
        title="Patients"
        subtitle={`${total} registered patients`}
        actions={
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Register Patient
          </button>
        }
      />

      {/* Search */}
      <div className="card mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Search by name, email, or patient ID..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {isLoading ? (
          <LoadingSpinner />
        ) : patients.length === 0 ? (
          <EmptyState icon={Users} title="No patients found" description="Register the first patient to get started." action={{ label: 'Register Patient', onClick: () => setShowModal(true) }} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="table-header">Patient</th>
                  <th className="table-header">Patient ID</th>
                  <th className="table-header">Age / Gender</th>
                  <th className="table-header">Blood Group</th>
                  <th className="table-header">Contact</th>
                  <th className="table-header">Registered</th>
                  <th className="table-header">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {patients.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-teal-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {p.user?.firstName?.[0]}{p.user?.lastName?.[0]}
                        </div>
                        <div>
                          <div className="font-medium text-slate-900">{p.user?.firstName} {p.user?.lastName}</div>
                          <div className="text-xs text-slate-400">{p.user?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className="font-mono text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">{p.patientUid}</span>
                    </td>
                    <td className="table-cell">
                      <div>{getAgeFromDOB(p.dateOfBirth)}</div>
                      <div className="text-xs text-slate-400 capitalize">{p.gender?.toLowerCase() || '—'}</div>
                    </td>
                    <td className="table-cell">
                      <StatusBadge status={p.bloodGroup} />
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <Phone className="w-3 h-3" /> {p.user?.phone || '—'}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Mail className="w-3 h-3" /> {p.user?.email}
                      </div>
                    </td>
                    <td className="table-cell text-slate-500">{formatDate(p.createdAt)}</td>
                    <td className="table-cell">
                      <Link href={`/patients/${p.id}`} className="btn-secondary text-xs px-2 py-1">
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

      {/* Pagination */}
      {total > 10 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-slate-500">Showing {patients.length} of {total}</p>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">Prev</button>
            <button onClick={() => setPage(p => p + 1)} disabled={patients.length < 10} className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">Next</button>
          </div>
        </div>
      )}

      {/* Register Modal */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); reset(); }} title="Register New Patient" size="lg">
        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">First Name *</label>
              <input {...register('firstName')} className="input" placeholder="First name" />
              {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName.message}</p>}
            </div>
            <div>
              <label className="label">Last Name *</label>
              <input {...register('lastName')} className="input" placeholder="Last name" />
              {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Email *</label>
              <input {...register('email')} type="email" className="input" placeholder="patient@email.com" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="label">Phone *</label>
              <input {...register('phone')} className="input" placeholder="10-digit phone" />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
            </div>
          </div>
          <div>
            <label className="label">Password *</label>
            <input {...register('password')} type="password" className="input" placeholder="Min 6 characters" />
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Date of Birth</label>
              <input {...register('dateOfBirth')} type="date" className="input" />
            </div>
            <div>
              <label className="label">Gender</label>
              <select {...register('gender')} className="input">
                <option value="">Select</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Blood Group</label>
              <select {...register('bloodGroup')} className="input">
                <option value="">Select</option>
                {['A_POS','A_NEG','B_POS','B_NEG','AB_POS','AB_NEG','O_POS','O_NEG'].map(bg => (
                  <option key={bg} value={bg}>{bg.replace('_', '')}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Address</label>
              <input {...register('address')} className="input" placeholder="Street address" />
            </div>
            <div>
              <label className="label">City</label>
              <input {...register('city')} className="input" placeholder="City" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Emergency Contact Name</label>
              <input {...register('emergencyName')} className="input" placeholder="Full name" />
            </div>
            <div>
              <label className="label">Emergency Contact Phone</label>
              <input {...register('emergencyContact')} className="input" placeholder="Phone number" />
            </div>
          </div>
          <div>
            <label className="label">Known Allergies</label>
            <textarea {...register('allergies')} className="input min-h-[60px]" placeholder="List any known allergies..." />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1">
              {mutation.isPending ? 'Registering...' : 'Register Patient'}
            </button>
            <button type="button" onClick={() => { setShowModal(false); reset(); }} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
