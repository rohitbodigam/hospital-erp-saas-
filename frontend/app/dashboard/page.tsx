'use client';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/components/layout/DashboardLayout';
import AdminDashboard from '@/components/modules/dashboard/AdminDashboard';
import DoctorDashboard from '@/components/modules/dashboard/DoctorDashboard';
import ReceptionistDashboard from '@/components/modules/dashboard/ReceptionistDashboard';
import PatientDashboard from '@/components/modules/dashboard/PatientDashboard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  if (loading || !user) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>;

  const renderDashboard = () => {
    switch (user.role) {
      case 'ADMIN': return <AdminDashboard />;
      case 'DOCTOR': return <DoctorDashboard />;
      case 'RECEPTIONIST': return <ReceptionistDashboard />;
      case 'PATIENT': return <PatientDashboard />;
      default: return <div>Unknown role</div>;
    }
  };

  return <DashboardLayout>{renderDashboard()}</DashboardLayout>;
}
