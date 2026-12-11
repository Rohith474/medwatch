'use client';
import { useState } from 'react';
import Link from 'next/link';
import { registerStaff } from '@/lib/staff-api';

type StaffRole = 'SUPER_ADMIN' | 'APPROVER' | 'UPLOADER' | 'DEPT_OFFICER';

const ROLE_CONFIG: Record<StaffRole, {
  title: string;
  subtitle: string;
  color: string;
  badge: string;
  regulation: string;
  requiredFields: string[];
  credentialLabel: string;
  credentialPlaceholder: string;
  credentialHint: string;
}> = {
  SUPER_ADMIN: {
    title: 'Super Admin',
    subtitle: 'Full System Control',
    color: '#2563eb',
    badge: '👑',
    regulation: 'Must be a Senior Gazetted Officer of the Kerala Drug Control Department. Grants full control to manage drugs, staff, approvals, regulations, and notifications. Requires Department Authorization Code.',
    requiredFields: ['employee_id', 'designation'],
    credentialLabel: 'Appointment Order Reference',
    credentialPlaceholder: 'e.g. GO-KL-DC-2024-01',
    credentialHint: 'Government appointment order or service book reference',
  },
  APPROVER: {
    title: 'Data Approver',
    subtitle: 'Licensed Drug Inspector',
    color: '#7c3aed',
    badge: '🔍',
    regulation: 'Must hold a valid Drug Inspector licence issued under the Drugs & Cosmetics Act 1940 by CDSCO or State Drug Control Authority. Minimum qualification: B.Pharm / M.Pharm / PharmD.',
    requiredFields: ['employee_id', 'designation', 'qualification', 'licence_number'],
    credentialLabel: 'Drug Inspector Licence No.',
    credentialPlaceholder: 'e.g. KL-DI-2024-0042',
    credentialHint: 'Issued by Kerala State Drug Control Authority / CDSCO',
  },
  UPLOADER: {
    title: 'Data Uploader',
    subtitle: 'Pharmaceutical Data Entry Officer',
    color: '#0891b2',
    badge: '📤',
    regulation: 'Must be a government employee with a recognised pharmacy qualification (minimum D.Pharm or Pharmacy Technician Certificate).',
    requiredFields: ['employee_id', 'qualification'],
    credentialLabel: 'Training / Qualification Certificate No. (Optional)',
    credentialPlaceholder: 'e.g. DPHARM-KL-2023-118',
    credentialHint: 'Certificate number of your D.Pharm / B.Pharm or pharmacy training',
  },
  DEPT_OFFICER: {
    title: 'Department Officer',
    subtitle: 'Gazette / Regulations Officer',
    color: '#059669',
    badge: '📜',
    regulation: 'Must be a gazette officer or section officer of the Kerala Drug Control Dept. with authority to publish official notifications and circulars.',
    requiredFields: ['employee_id', 'designation', 'licence_number'],
    credentialLabel: 'Department Posting Order No.',
    credentialPlaceholder: 'e.g. KL-POST-ORD-2024-004',
    credentialHint: 'Official posting order assigning you to Gazette/Regulations duty',
  },
};

const ROLE_SAMPLE_DATA: Record<StaffRole, {
  name: string;
  mobilePrefix: string;
  designation: string;
  qualification: string;
  licence_number: string;
  govt_id_number: string;
  admin_auth_code: string;
}> = {
  SUPER_ADMIN: {
    name: 'Dr. Arun Menon',
    mobilePrefix: '984701',
    designation: 'Deputy Drugs Controller',
    qualification: 'M.Pharm, Ph.D',
    licence_number: 'GO-KL-DC-2026-09',
    govt_id_number: 'KL-GOV-88412',
    admin_auth_code: 'KDC-ADMIN-2024',
  },
  APPROVER: {
    name: 'Meera Nair',
    mobilePrefix: '984702',
    designation: 'Senior Drug Inspector',
    qualification: 'B.Pharm, M.Pharm',
    licence_number: 'KL-DI-2026-0142',
    govt_id_number: 'KL-GOV-55231',
    admin_auth_code: '',
  },
  UPLOADER: {
    name: 'Rahul Krishnan',
    mobilePrefix: '984703',
    designation: 'Pharmacy Data Officer',
    qualification: 'D.Pharm',
    licence_number: 'DPHARM-KL-2025-318',
    govt_id_number: 'KL-GOV-66109',
    admin_auth_code: '',
  },
  DEPT_OFFICER: {
    name: 'Lakshmi Pillai',
    mobilePrefix: '984704',
    designation: 'Gazette & Regulations Officer',
    qualification: 'M.Pharm',
    licence_number: 'KL-POST-ORD-2026-012',
    govt_id_number: 'KL-GOV-77304',
    admin_auth_code: '',
  },
};

export default function StaffRegisterPage() {
  const [selectedRole, setSelectedRole] = useState<StaffRole>('APPROVER');
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    password: '',
    confirmPassword: '',
    department: 'Kerala Drug Control Dept.',
    employee_id: '',
    designation: '',
    qualification: '',
    licence_number: '',
    govt_id_type: 'GOVT_EMP_ID',
    govt_id_number: '',
    admin_auth_code: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [autoVerified, setAutoVerified] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const cfg = ROLE_CONFIG[selectedRole];
  const isReq = (field: string) => cfg.requiredFields.includes(field);

  const handleFillSample = () => {
    const sample = ROLE_SAMPLE_DATA[selectedRole];
    const rand4 = Math.floor(1000 + Math.random() * 9000);
    setError('');
    setForm({
      name: sample.name,
      mobile: `${sample.mobilePrefix}${rand4}`,
      password: 'DemoUser@2026',
      confirmPassword: 'DemoUser@2026',
      department: 'Kerala Drug Control Dept.',
      employee_id: `KL-EMP-${rand4}`,
      designation: sample.designation,
      qualification: sample.qualification,
      licence_number: sample.licence_number,
      govt_id_type: 'GOVT_EMP_ID',
      govt_id_number: sample.govt_id_number,
      admin_auth_code: sample.admin_auth_code,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanedMobile = form.mobile.replace(/[\s-]/g, '');
    if (!/^(\+\d{1,3})?\d{10}$/.test(cleanedMobile)) {
      setError('Please enter a valid 10-digit mobile number (e.g. 9876543210 or +919876543210).');
      return;
    }
    if (
      form.password.length < 8 ||
      !/[A-Z]/.test(form.password) ||
      !/[a-z]/.test(form.password) ||
      !/\d/.test(form.password) ||
      !/[^A-Za-z0-9]/.test(form.password)
    ) {
      setError('Password must be at least 8 characters and include uppercase, lowercase, number, and special character.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await registerStaff({
        name: form.name,
        mobile: form.mobile,
        password: form.password,
        role: selectedRole,
        department: form.department,
        employee_id: form.employee_id,
        designation: form.designation,
        qualification: form.qualification,
        licence_number: form.licence_number,
        govt_id_type: form.govt_id_type,
        govt_id_number: form.govt_id_number,
        admin_auth_code: form.admin_auth_code,
      });
      setAutoVerified(Boolean((res as { auto_verified?: boolean }).auto_verified));
      setSuccessMsg(res.message);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 text-slate-900">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-semibold px-3 py-1 rounded-full mb-3">
            Kerala Drug Control Dept.
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-950">
            Official Staff Registration
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Apply for portal access by submitting your government credentials &amp; certificates
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          {/* Top Bar */}
          <div className="bg-slate-50 px-6 py-3.5 flex items-center justify-between border-b border-slate-200">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Credential Verification
            </span>
            <Link href="/staff/login" className="text-xs text-cyan-700 hover:text-cyan-800 font-semibold">
              ← Back to Login
            </Link>
          </div>

          <div className="p-6 md:p-8">
            {successMsg ? (
              <div className="text-center py-8 space-y-4">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 font-black text-xl">
                  ✓
                </div>
                <h2 className="text-xl font-bold text-slate-950">
                  {autoVerified ? 'Super Admin Account Activated!' : 'Application Submitted!'}
                </h2>
                <p className="text-slate-600 text-sm max-w-md mx-auto leading-relaxed">{successMsg}</p>
                {autoVerified ? (
                  <div className="bg-cyan-50 border border-cyan-200 rounded-xl p-4 text-xs text-cyan-800 max-w-md mx-auto font-medium">
                    Status: VERIFIED &amp; ACTIVE (FULL CONTROL)
                    <br />
                    You can log in right now to access the Admin Dashboard.
                  </div>
                ) : (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-800 max-w-md mx-auto font-medium">
                    Status: PENDING SUPER ADMIN VERIFICATION
                    <br />
                    You will be able to log in once your licence &amp; certificates are verified.
                  </div>
                )}
                <div className="pt-4">
                  <Link
                    href="/staff/login"
                    className="inline-block rounded-full bg-cyan-600 hover:bg-cyan-700 text-white px-8 py-3 font-semibold text-sm transition-colors"
                  >
                    Go to Staff Login →
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Step 1: Role Selection */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <label className="block text-xs font-bold text-slate-700 tracking-wider uppercase">
                      1. Select Your Official Role
                    </label>
                    <button
                      type="button"
                      onClick={handleFillSample}
                      className="px-3 py-1.5 rounded-full bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 text-cyan-800 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Quick-Fill Sample Data ({cfg.title})
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {(Object.keys(ROLE_CONFIG) as StaffRole[]).map((role) => {
                      const r = ROLE_CONFIG[role];
                      const active = selectedRole === role;
                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={() => setSelectedRole(role)}
                          className={`text-left rounded-xl p-3.5 transition-colors cursor-pointer border ${
                            active
                              ? 'bg-cyan-50 border-cyan-600 ring-1 ring-cyan-600'
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-cyan-700">
                              {active ? 'Selected' : 'Role'}
                            </span>
                          </div>
                          <div className="font-bold text-sm text-slate-950">{r.title}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{r.subtitle}</div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Regulation Box for Selected Role */}
                  <div className="mt-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 leading-relaxed">
                    <span className="text-slate-900 font-bold uppercase tracking-wider">Eligibility &amp; Regulations ({cfg.title}): </span>
                    {cfg.regulation}
                  </div>
                </div>

                {/* Step 2: Account Details */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 tracking-wider uppercase mb-2.5">
                    2. Personal &amp; Login Details
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={e => setForm({ ...form, name: e.target.value })}
                        placeholder="Dr. Ananya Nair"
                        className="w-full bg-white border border-slate-300 focus:border-cyan-600 focus:outline-none rounded-xl px-3.5 py-2.5 text-slate-900 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number *</label>
                      <input
                        type="tel"
                        required
                        value={form.mobile}
                        onChange={e => setForm({ ...form, mobile: e.target.value })}
                        placeholder="10-digit mobile"
                        className="w-full bg-white border border-slate-300 focus:border-cyan-600 focus:outline-none rounded-xl px-3.5 py-2.5 text-slate-900 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Password (min 8 chars) *</label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={form.password}
                          onChange={e => setForm({ ...form, password: e.target.value })}
                          placeholder="Create password"
                          className="w-full bg-white border border-slate-300 focus:border-cyan-600 focus:outline-none rounded-xl pl-3.5 pr-10 py-2.5 text-slate-900 text-sm"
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
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password *</label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          required
                          value={form.confirmPassword}
                          onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                          placeholder="Re-enter password"
                          className="w-full bg-white border border-slate-300 focus:border-cyan-600 focus:outline-none rounded-xl pl-3.5 pr-10 py-2.5 text-slate-900 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(prev => !prev)}
                          aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                          className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                        >
                          {showConfirmPassword ? (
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
                  </div>
                </div>

                {/* Step 3: Official Credentials & Certificates */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 tracking-wider uppercase mb-2.5">
                    3. Official Certificates &amp; Credentials
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Employee ID {isReq('employee_id') && '*'}
                      </label>
                      <input
                        type="text"
                        required={isReq('employee_id')}
                        value={form.employee_id}
                        onChange={e => setForm({ ...form, employee_id: e.target.value })}
                        placeholder="e.g. KL-DC-2024-105"
                        className="w-full bg-white border border-slate-300 focus:border-cyan-600 focus:outline-none rounded-xl px-3.5 py-2.5 text-slate-900 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Designation {isReq('designation') ? '*' : '(Optional)'}
                      </label>
                      <input
                        type="text"
                        required={isReq('designation')}
                        value={form.designation}
                        onChange={e => setForm({ ...form, designation: e.target.value })}
                        placeholder="e.g. Drug Inspector / Lab Officer"
                        className="w-full bg-white border border-slate-300 focus:border-cyan-600 focus:outline-none rounded-xl px-3.5 py-2.5 text-slate-900 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Qualification {isReq('qualification') ? '*' : '(Optional)'}
                      </label>
                      <input
                        type="text"
                        required={isReq('qualification')}
                        value={form.qualification}
                        onChange={e => setForm({ ...form, qualification: e.target.value })}
                        placeholder="e.g. B.Pharm / M.Pharm / D.Pharm"
                        className="w-full bg-white border border-slate-300 focus:border-cyan-600 focus:outline-none rounded-xl px-3.5 py-2.5 text-slate-900 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {cfg.credentialLabel} {isReq('licence_number') && '*'}
                      </label>
                      <input
                        type="text"
                        required={isReq('licence_number')}
                        value={form.licence_number}
                        onChange={e => setForm({ ...form, licence_number: e.target.value })}
                        placeholder={cfg.credentialPlaceholder}
                        className="w-full bg-white border border-slate-300 focus:border-cyan-600 focus:outline-none rounded-xl px-3.5 py-2.5 text-slate-900 font-mono text-sm"
                      />
                      <span className="text-[11px] text-slate-500 mt-0.5 block">{cfg.credentialHint}</span>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Govt ID Type</label>
                      <select
                        value={form.govt_id_type}
                        onChange={e => setForm({ ...form, govt_id_type: e.target.value })}
                        className="w-full bg-white border border-slate-300 focus:border-cyan-600 focus:outline-none rounded-xl px-3.5 py-2.5 text-slate-900 text-sm"
                      >
                        <option value="GOVT_EMP_ID">Govt Employee ID Card</option>
                        <option value="AADHAAR">Aadhaar Card</option>
                        <option value="PAN">PAN Card</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Govt ID Number</label>
                      <input
                        type="text"
                        value={form.govt_id_number}
                        onChange={e => setForm({ ...form, govt_id_number: e.target.value })}
                        placeholder="ID number for verification"
                        className="w-full bg-white border border-slate-300 focus:border-cyan-600 focus:outline-none rounded-xl px-3.5 py-2.5 text-slate-900 font-mono text-sm"
                      />
                    </div>
                  </div>

                  {selectedRole === 'SUPER_ADMIN' && (
                    <div className="mt-4 bg-cyan-50 border border-cyan-200 rounded-xl p-4">
                      <label className="block text-xs font-bold text-cyan-800 uppercase tracking-wider mb-1">
                        Department Master Authorization Code *
                      </label>
                      <input
                        type="password"
                        required
                        value={form.admin_auth_code}
                        onChange={e => setForm({ ...form, admin_auth_code: e.target.value })}
                        placeholder="Enter Department Authorization Code"
                        className="w-full bg-white border border-cyan-300 focus:border-cyan-600 focus:outline-none rounded-xl px-3.5 py-2.5 text-slate-900 font-mono text-sm"
                      />
                      <span className="text-[11px] text-cyan-800 mt-1 block">
                        Required for Full Control Super Admin registration (Dev code: <code className="font-bold">KDC-ADMIN-2024</code>)
                      </span>
                    </div>
                  )}
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-xs font-medium">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white py-3 font-semibold text-sm transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Submitting Application...' : `Submit ${cfg.title} Application`}
                </button>

                <div className="text-center text-xs text-slate-500">
                  Already verified?{' '}
                  <Link href="/staff/login" className="text-cyan-700 hover:underline font-semibold">
                    Login to Staff Portal →
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
