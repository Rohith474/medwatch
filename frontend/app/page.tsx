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
    getNotifications().then((data) => setRecentAlerts(data.slice(0, 4))).catch(() => { });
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
      {/* Professional Organization Hero with Subtle Molecular Grid & Cyan Glow */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200">
        {/* Soft radial cyan glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(8,145,178,0.14),_transparent_65%)]"
        />
        {/* Pale-cyan hexagonal / molecular pattern */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-65"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="PharmCheck-hex" width="56" height="48.5" patternUnits="userSpaceOnUse">
              <path
                d="M28 0 L56 16.17 L56 48.5 L28 64.67 L0 48.5 L0 16.17 Z"
                fill="none"
                stroke="#a5f3fc"
                strokeWidth="1.2"
              />
              <circle cx="28" cy="0" r="2.5" fill="#67e8f9" />
              <circle cx="56" cy="16.17" r="2" fill="#a5f3fc" />
              <circle cx="0" cy="16.17" r="2" fill="#a5f3fc" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#PharmCheck-hex)" />
        </svg>

        <div className="relative z-10 max-w-6xl mx-auto px-4 py-14 md:py-20">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Brand Authority & Value Proposition */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-semibold px-3.5 py-1.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-600" />
                {t('dept_name')}
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-[52px] font-black tracking-tight text-slate-950 leading-[1.08]">
                {lang === 'en' ? (
                  <>
                    Verify Your Medicine{' '}
                    <span className="text-cyan-600">Before You Take It.</span>
                  </>
                ) : (
                  <>
                    മരുന്ന് കഴിക്കുന്നതിന് മുമ്പ്{' '}
                    <span className="text-cyan-600">ഗുണനിലവാരം പരിശോധിക്കൂ.</span>
                  </>
                )}
              </h1>

              <p className="text-base text-slate-600 max-w-xl leading-relaxed">
                {t('search_subtitle')}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/search"
                  className="px-6 py-3 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold transition-colors"
                >
                  {lang === 'en' ? 'Scan Medicine Box →' : 'മരുന്ന് ബോക്സ് സ്കാൻ ചെയ്യുക →'}
                </Link>
                <Link
                  href="/alerts"
                  className="px-6 py-3 rounded-full bg-white hover:border-cyan-500 border border-slate-300 text-slate-800 text-sm font-semibold transition-colors"
                >
                  {t('btn_all_recalls')}
                </Link>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                <span>180+ {lang === 'en' ? 'Verified Batches' : 'പരിശോധിച്ച ബാച്ചുകൾ'}</span>
                <span className="text-slate-300">•</span>
                <span>14 {lang === 'en' ? 'Kerala Districts' : 'കേരളത്തിലെ ജില്ലകൾ'}</span>
                <span className="text-slate-300">•</span>
                <span>{lang === 'en' ? 'DPDP 2023 Zero-Log Search' : 'DPDP 2023 സുരക്ഷിത തിരയൽ'}</span>
              </div>
            </div>

            {/* Right: Official Lab Verification Overview Card */}
            <div className="lg:col-span-5">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 md:p-7 space-y-5">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-700">
                    {lang === 'en' ? 'Pharmacovigilance Network' : 'ഫാർമക്കോവിജിലൻസ് ശൃംഖല'}
                  </div>
                  <h2 className="text-lg font-bold text-slate-950 mt-0.5">
                    {lang === 'en' ? 'CDSCO & Kerala Drug Control' : 'CDSCO & കേരള ഡ്രഗ് കൺട്രോൾ'}
                  </h2>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      title: lang === 'en' ? 'Batch Quality Screening' : 'ബാച്ച് ഗുണനിലവാര പരിശോധന',
                      desc: lang === 'en' ? 'Official NSQ, Spurious & Adulterated lab records' : 'ഔദ്യോഗിക NSQ, വ്യാജ മരുന്ന് ലാബ് വിവരങ്ങൾ',
                    },
                    {
                      title: lang === 'en' ? '14 District Coverage' : '14 ജില്ലകളിലും സേവനം',
                      desc: lang === 'en' ? 'Statewide pharmacy & hospital recall notices' : 'സംസ്ഥാനവ്യാപകമായ മരുന്ന് മുന്നറിയിപ്പുകൾ',
                    },
                    {
                      title: lang === 'en' ? 'Zero-Log Citizen Privacy' : 'പൂർണ്ണ സ്വകാര്യത',
                      desc: lang === 'en' ? 'DPDP Act 2023 compliant public lookup' : 'DPDP 2023 മാനദണ്ഡങ്ങൾ പാലിച്ചുള്ള പരിശോധന',
                    },
                  ].map((item) => (
                    <div key={item.title} className="bg-white border border-slate-200 rounded-xl p-3.5">
                      <div className="text-sm font-bold text-slate-900">{item.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                    </div>
                  ))}
                </div>

                <Link
                  href="/search"
                  className="block w-full text-center bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl px-5 py-3 text-sm font-bold transition-colors"
                >
                  {lang === 'en' ? 'Verify a Medicine Batch →' : 'മരുന്ന് ബാച്ച് പരിശോധിക്കുക →'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
        {/* Centered Editorial Intro + 4 White Metric Cards */}
        <div>
          <div className="text-center max-w-xl mx-auto mb-8">
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-neutral-950">
              {lang === 'en' ? 'Better Medicine Safety, Backed by Science' : 'ശാസ്ത്രീയമായ മരുന്ന് സുരക്ഷാ പരിശോധന'}
            </h2>
            <p className="text-sm text-neutral-600 mt-2">
              {lang === 'en'
                ? 'Official lab test records from CDSCO and Kerala Drug Control Laboratories.'
                : 'CDSCO, കേരള ഡ്രഗ് കൺട്രോൾ ലാബുകളിൽ നിന്നുള്ള ഔദ്യോഗിക പരിശോധനാ വിവരങ്ങൾ.'}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: lang === 'en' ? 'Verified Batches' : 'പരിശോധിച്ച ബാച്ചുകൾ', value: '180+', sub: lang === 'en' ? 'CDSCO & Kerala Labs' : 'CDSCO & കേരള ലാബുകൾ' },
              { label: lang === 'en' ? 'Districts Covered' : 'ജില്ലകൾ', value: '14', sub: lang === 'en' ? 'Kerala Districts' : 'കേരളത്തിലെ ജില്ലകൾ' },
              { label: lang === 'en' ? 'Active Alerts' : 'സജീവ മുന്നറിയിപ്പുകൾ', value: String(recentAlerts.length || 1), sub: lang === 'en' ? 'Active Recall Notices' : 'സജീവ അറിയിപ്പുകൾ' },
              { label: lang === 'en' ? 'Privacy Standard' : 'സ്വകാര്യത', value: 'DPDP 2023', sub: lang === 'en' ? 'Zero-Log Citizen Search' : 'സുരക്ഷിത തിരയൽ' },
            ].map((s) => (
              <div key={s.label} className="bg-white border border-neutral-200 rounded-xl p-5">
                <div className="text-2xl md:text-3xl font-bold text-neutral-950">{s.value}</div>
                <div className="text-xs font-semibold text-neutral-800 mt-1">{s.label}</div>
                <div className="text-[11px] text-neutral-500 mt-0.5">{s.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Alerts */}
        {recentAlerts.length > 0 && (
          <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-neutral-950">
                  {lang === 'en' ? 'Recent Active Recalls' : 'സമീപകാല മുന്നറിയിപ്പുകൾ'}
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {lang === 'en' ? 'Latest alerts from Kerala Drug Control & CDSCO' : 'കേരള ഡ്രഗ് കൺട്രോൾ & CDSCO അറിയിപ്പുകൾ'}
                </p>
              </div>
              <Link href="/alerts" className="text-xs font-semibold text-neutral-900 hover:underline">
                {lang === 'en' ? 'View All →' : 'എല്ലാം കാണുക →'}
              </Link>
            </div>
            <div className="divide-y divide-neutral-100">
              {recentAlerts.map((a) => (
                <div key={a.id} className="px-6 py-4 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-neutral-900">{a.title}</div>
                    <div className="text-xs text-neutral-500 mt-0.5 line-clamp-1">{a.body}</div>
                  </div>
                  <span className="text-[11px] font-semibold uppercase bg-neutral-100 border border-neutral-200 text-neutral-800 px-2.5 py-0.5 rounded-full flex-shrink-0">
                    {a.severity}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6 Official Verdict Stamps — Editorial Pastel Cards */}
        <div>
          <h2 className="text-xl font-serif font-bold text-neutral-950">6 Official Verdict Stamps</h2>
          <p className="text-xs text-neutral-600 mt-0.5 mb-5">
            PharmCheck never displays &quot;PASS&quot; — absence of a record is not a quality clearance.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { code: 'NSQ FOUND', desc: 'Batch failed official laboratory quality testing.', bg: 'bg-[#fed7aa]' },
              { code: 'SPURIOUS DRUG', desc: 'Counterfeit or imitation product identified.', bg: 'bg-[#fecaca]' },
              { code: 'ADULTERATED', desc: 'Contains harmful or substituted ingredients.', bg: 'bg-[#fef08a]' },
              { code: 'MISBRANDED', desc: 'Incorrect label, expiry, or manufacturer claim.', bg: 'bg-[#e0e7ff]' },
              { code: 'NO ADVERSE REPORT FOUND', desc: 'Not in any failed list (not a quality clearance).', bg: 'bg-[#bbf7d0]' },
              { code: 'DATA UNAVAILABLE', desc: 'Insufficient input to match a batch record.', bg: 'bg-white' },
            ].map((v) => (
              <div key={v.code} className={`${v.bg} border border-neutral-900/10 rounded-2xl p-5`}>
                <div className="text-xs font-bold text-neutral-950 tracking-wide">{v.code}</div>
                <div className="text-xs text-neutral-800 mt-1.5 leading-relaxed">{v.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
