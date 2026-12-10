'use client';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { clearSession, StaffUser } from '@/lib/staff-api';

export function StaffRedirect({ to = '/staff/login' }: { to?: string }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(to);
  }, [router, to]);
  return null;
}

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  APPROVER: 'Data Approver',
  UPLOADER: 'Data Uploader',
  DEPT_OFFICER: 'Department Officer',
};

const ROLE_NAV: Record<string, { label: string; href: string }[]> = {
  SUPER_ADMIN: [
    { label: 'Dashboard', href: '/staff/dashboard' },
    { label: 'Drug Database', href: '/staff/drugs' },
    { label: 'CDSCO Import', href: '/staff/cdsco-import' },
    { label: 'Citizen Reports', href: '/staff/reports' },
    { label: 'Approve Records', href: '/staff/approve' },
    { label: 'Add Drug Record', href: '/staff/upload' },
    { label: 'Regulations', href: '/staff/regulations' },
    { label: 'Notifications', href: '/staff/notifications' },
    { label: 'Manage Staff', href: '/staff/manage' },
    { label: 'Audit Log', href: '/staff/audit-log' },
  ],
  APPROVER: [
    { label: 'Pending Approvals', href: '/staff/approve' },
    { label: 'Citizen Reports', href: '/staff/reports' },
  ],
  UPLOADER: [
    { label: 'Add Drug Record', href: '/staff/upload' },
    { label: 'CDSCO PDF Import', href: '/staff/cdsco-import' },
  ],
  DEPT_OFFICER: [
    { label: 'Manage Regulations', href: '/staff/regulations' },
  ],
};

function getInitials(name: string): string {
  const parts = (name || 'MW').trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (parts[0].slice(0, 2) || 'MW').toUpperCase();
}

export default function StaffLayout({ children, user }: { children: React.ReactNode; user: StaffUser }) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    clearSession();
    router.push('/staff/login');
  };

  const nav = ROLE_NAV[user.role] || [];
  const currentTitle = nav.find((n) => n.href === pathname)?.label || 'Staff Portal';

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-900">
      {/* Sidebar — Deep Medical Teal */}
      <aside className="w-60 bg-cyan-950 text-white flex flex-col flex-shrink-0 border-r border-cyan-900">
        {/* Brand */}
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-cyan-900">
          <span className="w-6 h-6 rounded-md bg-cyan-500 text-white flex items-center justify-center font-black text-sm">
            +
          </span>
          <Link href="/" className="text-sm font-bold tracking-wider uppercase text-white">
            PharmCheck
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-cyan-800/70 text-white border border-cyan-600/50'
                    : 'text-cyan-200/80 hover:text-white hover:bg-cyan-900/60'
                }`}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom links */}
        <div className="p-3 border-t border-white/10 space-y-1">
          <Link
            href="/"
            className="flex items-center px-3.5 py-2.5 rounded-xl text-sm font-medium text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            Public Website
          </Link>
          <button
            onClick={handleLogout}
            className="w-full text-left flex items-center px-3.5 py-2.5 rounded-xl text-sm font-medium text-neutral-400 hover:text-red-400 hover:bg-white/5 transition-colors cursor-pointer"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top white header bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between flex-shrink-0">
          <h2 className="text-lg font-bold text-slate-900">{currentTitle}</h2>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-semibold text-slate-900 leading-tight">{user.name}</div>
              <div className="text-xs text-slate-500">{ROLE_LABELS[user.role] || user.role}</div>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-700">
              {getInitials(user.name)}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
