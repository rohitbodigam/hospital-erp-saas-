'use client';
import { useState, ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { cn, getInitials } from '@/lib/utils';
import {
  LayoutDashboard, Users, Calendar, FileText, Pill, Activity,
  Receipt, BarChart3, Building2, Heart, Menu, X, LogOut,
  ChevronDown, Bell, Settings, UserCog, Stethoscope
} from 'lucide-react';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  roles: string[];
}

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'] },
  { href: '/patients', label: 'Patients', icon: Users, roles: ['ADMIN', 'DOCTOR', 'RECEPTIONIST'] },
  { href: '/appointments', label: 'Appointments', icon: Calendar, roles: ['ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'] },
  { href: '/consultations', label: 'Consultations', icon: Stethoscope, roles: ['ADMIN', 'DOCTOR'] },
  { href: '/prescriptions', label: 'Prescriptions', icon: Pill, roles: ['ADMIN', 'DOCTOR', 'PATIENT'] },
  { href: '/treatments', label: 'Treatments', icon: Activity, roles: ['ADMIN', 'DOCTOR', 'PATIENT'] },
  { href: '/billing', label: 'Billing', icon: Receipt, roles: ['ADMIN', 'RECEPTIONIST'] },
  { href: '/reports', label: 'Reports', icon: BarChart3, roles: ['ADMIN', 'DOCTOR'] },
  { href: '/departments', label: 'Departments', icon: Building2, roles: ['ADMIN'] },
  { href: '/doctors', label: 'Doctors', icon: UserCog, roles: ['ADMIN', 'RECEPTIONIST'] },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const filteredNav = navItems.filter(item => user?.role && item.roles.includes(user.role));

  const Sidebar = () => (
    <aside className={cn(
      'fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-100 flex flex-col transform transition-transform duration-300',
      sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
    )}>
      {/* Logo */}
      <div className="flex items-center gap-3 p-5 border-b border-slate-100">
        <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-teal-500 rounded-xl flex items-center justify-center shadow-sm">
          <Heart className="w-5 h-5 text-white" fill="white" />
        </div>
        <div>
          <div className="font-bold text-slate-900 text-sm">MedCore ERP</div>
          <div className="text-xs text-slate-400">Hospital Management</div>
        </div>
        <button onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden text-slate-400 hover:text-slate-600">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role badge */}
      <div className="px-5 py-3">
        <span className={cn(
          'text-xs font-semibold px-2 py-1 rounded-md uppercase tracking-wider',
          user?.role === 'ADMIN' && 'bg-purple-100 text-purple-700',
          user?.role === 'DOCTOR' && 'bg-blue-100 text-blue-700',
          user?.role === 'RECEPTIONIST' && 'bg-green-100 text-green-700',
          user?.role === 'PATIENT' && 'bg-orange-100 text-orange-700',
        )}>{user?.role}</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 overflow-y-auto space-y-0.5">
        {filteredNav.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setSidebarOpen(false)}
            className={cn('sidebar-link', pathname === href || pathname.startsWith(href + '/') ? 'active' : '')}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      {/* User section */}
      <div className="p-4 border-t border-slate-100">
        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 cursor-pointer">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-teal-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
            {user && getInitials(user.firstName, user.lastName)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-slate-900 truncate">{user?.firstName} {user?.lastName}</div>
            <div className="text-xs text-slate-500 truncate">{user?.email}</div>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2 mt-1 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className="lg:ml-64 flex flex-col min-h-screen">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-100 px-4 py-3 flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-slate-500 hover:text-slate-700"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex-1" />

          <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-teal-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                {user && getInitials(user.firstName, user.lastName)}
              </div>
              <span className="hidden sm:block text-sm font-medium text-slate-700">{user?.firstName}</span>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-slate-100 py-1 z-50">
                <div className="px-3 py-2 border-b border-slate-100">
                  <div className="text-sm font-medium text-slate-900">{user?.firstName} {user?.lastName}</div>
                  <div className="text-xs text-slate-500">{user?.email}</div>
                </div>
                <Link href="/settings" className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
                  <Settings className="w-4 h-4" /> Settings
                </Link>
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
