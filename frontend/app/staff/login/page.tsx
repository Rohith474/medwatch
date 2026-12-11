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
  const [showPassword, setShowPassword] = useState(false);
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
            <span className="w-8 h-8 rounded-lg bg-cyan-700 text-white flex items-center justify-center font-black text-base">
              +
            </span>
            <span className="text-xl font-bold tracking-tight text-slate-900">PharmCheck</span>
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
                className="w-full border border-slate-300 focus:border-cyan-700 focus:outline-none rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full border border-slate-300 focus:border-cyan-700 focus:outline-none rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-3.5 py-2.5 text-xs font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-cyan-700 hover:bg-cyan-800 text-white rounded-xl py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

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
