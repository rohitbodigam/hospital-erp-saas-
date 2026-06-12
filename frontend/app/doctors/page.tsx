'use client';
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/ui/PageHeader';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import Modal from '@/components/ui/Modal';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Stethoscope, Plus, Edit2, Search } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const doctorSchema = z.object({
  firstName: z.string().min(2, 'First name required'),
  lastName: z.string().min(2, 'Last name required'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  password: z.string().optional(),
  departmentId: z.string().min(1, 'Department is required'),
  specialization: z.string().min(2, 'Specialization required'),
  licenseNumber: z.string().min(2, 'License required'),
  bio: z.string().optional(),
  consultFee: z.preprocess((a) => parseInt(z.string().parse(a), 10), z.number().min(0)),
  isAvailable: z.boolean().default(true),
});

type DoctorFormData = z.infer<typeof doctorSchema>;

export default function DoctorsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!loading && !user) router.push('/login');
    if (!loading && user && !['ADMIN', 'RECEPTIONIST'].includes(user.role)) router.push('/dashboard');
  }, [user, loading, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['doctors', search],
    queryFn: () => api.get(`/api/doctors?search=${search}`).then(r => r.data),
    enabled: !!user,
  });

  const { data: deptData } = useQuery({
    queryKey: ['departments-select'],
    queryFn: () => api.get('/api/departments').then(r => r.data),
    enabled: !!user,
  });

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<DoctorFormData>({
    resolver: zodResolver(doctorSchema),
    defaultValues: { consultFee: 500, isAvailable: true },
  });

  const mutation = useMutation({
    mutationFn: (data: DoctorFormData) => 
      editingId 
        ? api.put(`/api/doctors/${editingId}`, data)
        : api.post('/api/doctors', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      setShowModal(false);
      reset();
      setEditingId(null);
      toast.success(editingId ? 'Doctor updated' : 'Doctor created');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message || 'Failed to save doctor');
    },
  });

  const openEditModal = (doctor: any) => {
    setEditingId(doctor.id);
    setValue('firstName', doctor.user.firstName);
    setValue('lastName', doctor.user.lastName);
    setValue('email', doctor.user.email);
    setValue('phone', doctor.user.phone || '');
    setValue('departmentId', doctor.departmentId);
    setValue('specialization', doctor.specialization);
    setValue('licenseNumber', doctor.licenseNumber);
    setValue('bio', doctor.bio || '');
    setValue('consultFee', doctor.consultFee);
    setValue('isAvailable', doctor.isAvailable);
    setShowModal(true);
  };

  const doctors = data?.data || [];
  const departments = deptData?.data || [];
  const canManage = user?.role === 'ADMIN';

  return (
    <DashboardLayout>
      <PageHeader
        title="Doctors"
        subtitle="Manage hospital doctors and staff"
        actions={
          canManage ? (
            <button 
              onClick={() => { setEditingId(null); reset(); setShowModal(true); }} 
              className="btn-primary"
            >
              <Plus className="w-4 h-4" /> Add Doctor
            </button>
          ) : undefined
        }
      />

      <div className="card mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search doctors by name or specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
      </div>

      <div className="card overflow-hidden p-0">
        {isLoading ? <LoadingSpinner /> : doctors.length === 0 ? (
          <EmptyState 
            icon={Stethoscope} 
            title="No doctors found" 
            description="Add doctors to your hospital staff." 
            action={canManage ? { label: 'Add Doctor', onClick: () => { setEditingId(null); reset(); setShowModal(true); } } : undefined} 
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="table-header">Name</th>
                  <th className="table-header">Department</th>
                  <th className="table-header">Specialization</th>
                  <th className="table-header">Contact</th>
                  <th className="table-header">Fee (₹)</th>
                  <th className="table-header">Status</th>
                  {canManage && <th className="table-header">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {doctors.map((doctor: any) => (
                  <tr key={doctor.id} className="hover:bg-slate-50 transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-xs">
                          {doctor.user.firstName[0]}{doctor.user.lastName[0]}
                        </div>
                        <div className="font-medium text-slate-900">Dr. {doctor.user.firstName} {doctor.user.lastName}</div>
                      </div>
                    </td>
                    <td className="table-cell">{doctor.department?.name}</td>
                    <td className="table-cell">{doctor.specialization}</td>
                    <td className="table-cell">
                      <div className="text-sm">{doctor.user.email}</div>
                      <div className="text-xs text-slate-500">{doctor.user.phone}</div>
                    </td>
                    <td className="table-cell font-medium">₹{doctor.consultFee}</td>
                    <td className="table-cell">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${doctor.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {doctor.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    {canManage && (
                      <td className="table-cell">
                        <button onClick={() => openEditModal(doctor)} className="text-blue-600 hover:text-blue-700 p-1">
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingId ? 'Edit Doctor' : 'Add Doctor'} size="lg">
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">First Name *</label>
              <input {...register('firstName')} className="input" />
              {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName.message}</p>}
            </div>
            <div>
              <label className="label">Last Name *</label>
              <input {...register('lastName')} className="input" />
              {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName.message}</p>}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Email *</label>
              <input {...register('email')} type="email" className="input" disabled={!!editingId} />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="label">Phone</label>
              <input {...register('phone')} className="input" />
            </div>
          </div>

          {!editingId && (
            <div>
              <label className="label">Password (Optional, defaults to Doctor@123)</label>
              <input {...register('password')} type="password" className="input" />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Department *</label>
              <select {...register('departmentId')} className="input">
                <option value="">Select Department</option>
                {departments.map((d: any) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              {errors.departmentId && <p className="text-red-500 text-xs mt-1">{errors.departmentId.message}</p>}
            </div>
            <div>
              <label className="label">Specialization *</label>
              <input {...register('specialization')} className="input" />
              {errors.specialization && <p className="text-red-500 text-xs mt-1">{errors.specialization.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">License Number *</label>
              <input {...register('licenseNumber')} className="input" disabled={!!editingId} />
              {errors.licenseNumber && <p className="text-red-500 text-xs mt-1">{errors.licenseNumber.message}</p>}
            </div>
            <div>
              <label className="label">Consultation Fee (₹) *</label>
              <input {...register('consultFee')} type="number" min="0" className="input" />
              {errors.consultFee && <p className="text-red-500 text-xs mt-1">{errors.consultFee.message}</p>}
            </div>
          </div>

          <div>
            <label className="label">Bio</label>
            <textarea {...register('bio')} className="input" rows={2} />
          </div>

          {editingId && (
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isAvailable" {...register('isAvailable')} className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600" />
              <label htmlFor="isAvailable" className="text-sm font-medium text-slate-700">Available for Appointments</label>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary">
              {mutation.isPending ? 'Saving...' : 'Save Doctor'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
