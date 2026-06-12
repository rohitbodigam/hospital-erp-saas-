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
import { Building2, Plus, Edit2, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const departmentSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
});

type DepartmentFormData = z.infer<typeof departmentSchema>;

export default function DepartmentsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
    if (!loading && user && !['ADMIN', 'RECEPTIONIST'].includes(user.role)) router.push('/dashboard');
  }, [user, loading, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.get('/api/departments').then(r => r.data),
    enabled: !!user && ['ADMIN', 'RECEPTIONIST'].includes(user.role),
  });

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<DepartmentFormData>({
    resolver: zodResolver(departmentSchema),
    defaultValues: { isActive: true },
  });

  const mutation = useMutation({
    mutationFn: (data: DepartmentFormData) => 
      editingId 
        ? api.put(`/api/departments/${editingId}`, data)
        : api.post('/api/departments', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      setShowModal(false);
      reset();
      setEditingId(null);
      toast.success(editingId ? 'Department updated' : 'Department created');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message || 'Failed to save department');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/departments/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      toast.success('Department deactivated');
    },
  });

  const openEditModal = (dept: { id: string, name: string, description: string, isActive: boolean }) => {
    setEditingId(dept.id);
    setValue('name', dept.name);
    setValue('description', dept.description || '');
    setValue('isActive', dept.isActive);
    setShowModal(true);
  };

  const departments = data?.data || [];
  const canManage = user?.role === 'ADMIN';

  return (
    <DashboardLayout>
      <PageHeader
        title="Departments"
        subtitle="Manage hospital departments"
        actions={
          canManage ? (
            <button 
              onClick={() => { setEditingId(null); reset(); setShowModal(true); }} 
              className="btn-primary"
            >
              <Plus className="w-4 h-4" /> Add Department
            </button>
          ) : undefined
        }
      />

      <div className="card overflow-hidden p-0">
        {isLoading ? <LoadingSpinner /> : departments.length === 0 ? (
          <EmptyState 
            icon={Building2} 
            title="No departments found" 
            description="Add departments to organize your hospital." 
            action={canManage ? { label: 'Add Department', onClick: () => { setEditingId(null); reset(); setShowModal(true); } } : undefined} 
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="table-header">Name</th>
                  <th className="table-header">Description</th>
                  <th className="table-header">Doctors</th>
                  <th className="table-header">Appointments</th>
                  <th className="table-header">Status</th>
                  {canManage && <th className="table-header">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {departments.map((dept: any) => (
                  <tr key={dept.id} className="hover:bg-slate-50 transition-colors">
                    <td className="table-cell font-medium text-slate-900">{dept.name}</td>
                    <td className="table-cell text-slate-500 max-w-xs truncate">{dept.description || '—'}</td>
                    <td className="table-cell">{dept._count?.doctors || 0}</td>
                    <td className="table-cell">{dept._count?.appointments || 0}</td>
                    <td className="table-cell">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${dept.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {dept.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    {canManage && (
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEditModal(dept)} className="text-blue-600 hover:text-blue-700 p-1">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          {dept.isActive && (
                            <button 
                              onClick={() => { if(confirm('Deactivate this department?')) deleteMutation.mutate(dept.id); }} 
                              className="text-red-500 hover:text-red-600 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingId ? 'Edit Department' : 'Add Department'}>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
          <div>
            <label className="label">Department Name *</label>
            <input {...register('name')} className="input" placeholder="e.g. Cardiology" />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label">Description</label>
            <textarea {...register('description')} className="input" rows={3} placeholder="Department details..." />
          </div>
          {editingId && (
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isActive" {...register('isActive')} className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600" />
              <label htmlFor="isActive" className="text-sm font-medium text-slate-700">Active</label>
            </div>
          )}
          <div className="flex items-center justify-end gap-3 pt-4">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary">
              {mutation.isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
