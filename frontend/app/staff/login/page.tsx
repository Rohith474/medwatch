'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { staffLogin, saveSession } from '@/lib/staff-api';

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  APPROVER: 'Data Approver',
  UPLOADER: 'Data Uploader',
  DEPT_OFFICER: 'Department Officer',
};

const ROLE_DEMO: Record<string, { mobile: string; password: string }> = {
  SUPER_ADMIN: { mobile: '9000000001', password: 'SuperAdmin@2024' },
  APPROVER: { mobile: '9000000002', password: 'Approver@2024' },
  UPLOADER: { mobile: '9000000003', password: 'Uploader@2024' },
  DEPT_OFFICER: { mobile: '9000000004', password: 'DeptOfficer@2024' },
};

const ROLE_REDIRECT: Record<string, string> = {
  SUPER_ADMIN: '/staff/dashboard',
  APPROVER: '/staff/approve',
  UPLOADER: '/staff/upload',
  DEPT_OFFICER: '/staff/regulations',
};

export default function StaffLoginPage() {
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSelectRole = (role: string) => {
    setSelectedRole(role);
    setError('');
    const demo = ROLE_DEMO[role];
    if (demo) {
      setMobile(demo.mobile);
      setPassword(demo.password);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await staffLogin(mobile, password);
      saveSession(res.access, res.user);
      if (res.must_change_password) {
        router.push('/staff/change-password');
        return;
      }
      router.push(ROLE_REDIRECT[res.user.role] || '/staff/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2.5 mb-2">
            <span className="w-8 h-8 rounded-lg bg-teal-700 text-white flex items-center justify-center font-black text-base">
              +
            </span>
            <span className="text-xl font-bold tracking-tight text-slate-900">MEDWATCH</span>
          </div>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">
            Kerala Drug Control Department — Staff Portal
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
          <h1 className="text-lg font-bold text-slate-900">Sign in to Staff Portal</h1>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            Enter your registered mobile number and password.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mobile Number
              </label>
              <input
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="9000000001"
                required
                className="w-full border border-slate-300 focus:border-teal-700 focus:outline-none rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full border border-slate-300 focus:border-teal-700 focus:outline-none rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-3.5 py-2.5 text-xs font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-700 hover:bg-teal-800 text-white rounded-xl py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Quick-Fill Demo Role Selector */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2.5 text-center">
              Quick-Fill Demo Role
            </div>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(ROLE_LABELS).map(([role, label]) => {
                const isSelected = selectedRole === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleSelectRole(role)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Link to Registration */}
          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500 mb-2">New department official or inspector?</p>
            <Link
              href="/staff/register"
              className="inline-block w-full py-2 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold transition-colors"
            >
              Apply for Staff Access / Register →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
