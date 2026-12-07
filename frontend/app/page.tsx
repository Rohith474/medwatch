'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getNotifications, Notification } from '@/lib/api';
import { useLang } from '@/lib/i18n';

export default function HomePage() {
  const [batchNo, setBatchNo] = useState('');
  const [drugName, setDrugName] = useState('');
  const [recentAlerts, setRecentAlerts] = useState<Notification[]>([]);
  const router = useRouter();
  const { lang, t } = useLang();

  useEffect(() => {
    getNotifications().then((data) => setRecentAlerts(data.slice(0, 4))).catch(() => {});
  }, []);

  const handleQuickVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (batchNo.trim()) params.set('batch', batchNo.trim());
    if (drugName.trim()) params.set('drug', drugName.trim());
    router.push(`/search?${params.toString()}`);
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-900">
      {/* Clean Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 py-14 md:py-18">
          <div className="inline-flex items-center gap-2 bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold px-3 py-1 rounded-full mb-5">
            {t('dept_name')}
          </div>

          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 leading-tight max-w-2xl">
            {lang === 'en' ? 'Is Your Medicine Safe to Take?' : 'നിങ്ങളുടെ മരുന്ന് സുരക്ഷിതമാണോ?'}
          </h1>

          <p className="text-slate-600 text-base md:text-lg mt-4 max-w-2xl leading-relaxed">
            {t('search_subtitle')}
          </p>

          {/* Quick Verify Form */}
          <form
            onSubmit={handleQuickVerify}
            className="mt-8 bg-slate-50 border border-slate-200 rounded-2xl p-4 md:p-5 max-w-3xl"
          >
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-3">
              {lang === 'en' ? 'Quick Verify' : 'വേഗത്തിലുള്ള പരിശോധന'}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <input
                type="text"
                value={batchNo}
                onChange={(e) => setBatchNo(e.target.value)}
                placeholder={t('label_batch')}
                className="md:col-span-5 bg-white border border-slate-300 focus:border-teal-700 focus:outline-none rounded-xl px-4 py-2.5 text-sm text-slate-900"
              />
              <input
                type="text"
                value={drugName}
                onChange={(e) => setDrugName(e.target.value)}
                placeholder={t('label_drug')}
                className="md:col-span-5 bg-white border border-slate-300 focus:border-teal-700 focus:outline-none rounded-xl px-4 py-2.5 text-sm text-slate-900"
              />
              <button
                type="submit"
                className="md:col-span-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'Verify' : 'പരിശോധിക്കുക'}
              </button>
            </div>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/search"
              className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors"
            >
              {lang === 'en' ? 'Scan Medicine Box' : 'മരുന്ന് ബോക്സ് സ്കാൻ ചെയ്യുക'}
            </Link>
            <Link
              href="/alerts"
              className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors"
            >
              {t('btn_all_recalls')}
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-10">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: lang === 'en' ? 'Verified Batches' : 'പരിശോധിച്ച ബാച്ചുകൾ', value: '180+', sub: lang === 'en' ? 'CDSCO & Kerala Labs' : 'CDSCO & കേരള ലാബുകൾ', badge: lang === 'en' ? 'Updated' : 'പുതുക്കിയത്' },
            { label: lang === 'en' ? 'Districts Covered' : 'ജില്ലകൾ', value: '14', sub: lang === 'en' ? 'Kerala Districts' : 'കേരളത്തിലെ ജില്ലകൾ', badge: lang === 'en' ? 'Connected' : 'ബന്ധിപ്പിച്ചു' },
            { label: lang === 'en' ? 'Active Alerts' : 'സജീവ മുന്നറിയിപ്പുകൾ', value: String(recentAlerts.length || 1), sub: lang === 'en' ? 'Active Recall Notices' : 'സജീവ അറിയിപ്പുകൾ', badge: lang === 'en' ? 'Live' : 'ലൈവ്' },
            { label: lang === 'en' ? 'Privacy Standard' : 'സ്വകാര്യത', value: 'DPDP 2023', sub: lang === 'en' ? 'Zero-Log Citizen Search' : 'സുരക്ഷിത തിരയൽ', badge: lang === 'en' ? 'Compliant' : 'സുരക്ഷിതം' },
          ].map((s) => (
            <div key={s.label} className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {s.label}
                </span>
                <span className="text-[10px] font-medium bg-slate-100 border border-slate-200 text-slate-600 px-2 py-0.5 rounded-full">
                  {s.badge}
                </span>
              </div>
              <div className="text-2xl font-bold text-slate-900">{s.value}</div>
              <div className="text-xs text-slate-500 mt-1">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Recent Alerts */}
        {recentAlerts.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Recent Active Recalls</h2>
                <p className="text-xs text-slate-500 mt-0.5">Latest alerts from Kerala Drug Control &amp; CDSCO</p>
              </div>
              <Link href="/alerts" className="text-xs font-semibold text-slate-700 hover:text-slate-900">
                View All →
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {recentAlerts.map((a) => (
                <div key={a.id} className="px-6 py-4 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{a.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{a.body}</div>
                  </div>
                  <span className="text-[11px] font-semibold uppercase bg-slate-100 border border-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full flex-shrink-0">
                    {a.severity}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6 Official Verdict Stamps */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-base font-bold text-slate-900">6 Official Verdict Stamps</h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-5">MEDWATCH never displays &quot;PASS&quot; — absence of a record is not a quality clearance.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { code: 'NSQ FOUND', desc: 'Batch failed official laboratory quality testing.' },
              { code: 'SPURIOUS DRUG', desc: 'Counterfeit or imitation product identified.' },
              { code: 'ADULTERATED', desc: 'Contains harmful or substituted ingredients.' },
              { code: 'MISBRANDED', desc: 'Incorrect label, expiry, or manufacturer claim.' },
              { code: 'NO ADVERSE REPORT FOUND', desc: 'Not in any failed list (not a quality clearance).' },
              { code: 'DATA UNAVAILABLE', desc: 'Insufficient input to match a batch record.' },
            ].map((v) => (
              <div key={v.code} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
                <div className="text-xs font-bold text-slate-900 tracking-wide">{v.code}</div>
                <div className="text-xs text-slate-600 mt-1 leading-relaxed">{v.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
