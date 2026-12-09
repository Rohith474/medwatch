'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import StaffLayout, { StaffRedirect } from '@/components/StaffLayout';
import { getDashboardStats, DashboardStats, useStaffSession } from '@/lib/staff-api';

function StatCard({
  label,
  value,
  sub,
  badge,
  highlight = false,
}: {
  label: string;
  value: number | string;
  sub: string;
  badge: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`bg-white rounded-2xl p-5 transition-all ${
        highlight
          ? 'border-2 border-cyan-700 shadow-sm'
          : 'border border-slate-200 shadow-xs'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>
        <span className="text-[11px] font-medium text-slate-600 bg-slate-100 border border-slate-200 rounded-full px-2.5 py-0.5 whitespace-nowrap">
          {badge}
        </span>
      </div>
      <div className="text-3xl font-bold text-slate-900 tracking-tight">{value}</div>
      <div className="text-xs text-slate-500 mt-1.5">{sub}</div>
    </div>
  );
}

export default function SuperAdminDashboard() {
  const { ready, user } = useStaffSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ready || !user || user.role !== 'SUPER_ADMIN') return;
    getDashboardStats().then(setStats).catch((e) => setError(e.message));
  }, [ready, user]);

  if (!ready) return null;
  if (!user) return <StaffRedirect />;
  if (user.role !== 'SUPER_ADMIN') return <StaffRedirect to={getRoleRoute(user.role)} />;

  return (
    <StaffLayout user={user}>
      <div className="max-w-6xl space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {stats ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Pending Approvals"
              value={stats.pending_approvals}
              sub="Awaiting Approver sign-off"
              badge={stats.pending_approvals > 0 ? 'Needs review' : 'All clear'}
              highlight={stats.pending_approvals > 0}
            />
            <StatCard
              label="Live Drug Alerts"
              value={stats.live_alerts}
              sub="Active public recall records"
              badge="Published"
            />
            <StatCard
              label="Regulations"
              value={stats.regulations}
              sub="Kerala Gazette circulars"
              badge="Active"
            />
            <StatCard
              label="Total Staff"
              value={stats.total_staff}
              sub={`${stats.notifications_sent} alerts dispatched`}
              badge="Verified"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-2xl h-32 animate-pulse" />
            ))}
          </div>
        )}

        {/* Quick Operations Table-Style Card */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="text-base font-bold text-slate-900">Department Operations</h3>
            <p className="text-xs text-slate-500 mt-0.5">Quick access to core Kerala Drug Control workflows</p>
          </div>
          <div className="divide-y divide-slate-100">
            {[
              { href: '/staff/drugs', title: 'Drug Database', desc: 'View, search, publish/hide, or export all drug records', tag: 'Registry' },
              { href: '/staff/approve', title: 'Pending Approvals', desc: `${stats?.pending_approvals ?? '...'} staged records awaiting verification`, tag: 'Review' },
              { href: '/staff/cdsco-import', title: 'CDSCO PDF Import', desc: 'Upload or auto-sync monthly CDSCO NSQ alert PDFs', tag: 'Ingestion' },
              { href: '/staff/reports', title: 'Citizen Reports', desc: 'Investigate complaints and flag batches to Drug DB', tag: 'Field' },
              { href: '/staff/manage', title: 'Manage Staff', desc: `${stats?.total_staff ?? '...'} registered department accounts`, tag: 'RBAC' },
              { href: '/staff/audit-log', title: 'Audit Log', desc: 'View tamper-evident government activity ledger', tag: 'Compliance' },
            ].map((row) => (
              <Link
                key={row.href}
                href={row.href}
                className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">{row.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{row.desc}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-slate-600 bg-slate-100 border border-slate-200 rounded-full px-2.5 py-0.5">
                    {row.tag}
                  </span>
                  <span className="text-slate-400 text-sm">→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </StaffLayout>
  );
}

function getRoleRoute(role: string) {
  const routes: Record<string, string> = {
    APPROVER: '/staff/approve',
    UPLOADER: '/staff/upload',
    DEPT_OFFICER: '/staff/regulations',
  };
  return routes[role] || '/staff/login';
}
