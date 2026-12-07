'use client';
import Link from 'next/link';
import { useLang } from '@/lib/i18n';

export default function AlertTicker() {
  const { lang } = useLang();

  return (
    <div className="bg-slate-100 border-b border-slate-200 text-slate-700 py-2 px-4 text-xs">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 truncate">
          <span className="font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded">
            {lang === 'en' ? 'Recall Notice' : 'മുന്നറിയിപ്പ്'}
          </span>
          <span className="truncate">
            {lang === 'en'
              ? 'Active NSQ & Spurious drug alerts published by CDSCO & Kerala Drug Control.'
              : 'CDSCO, കേരള ഡ്രഗ് കൺട്രോൾ എന്നിവ പുറപ്പെടുവിച്ച സജീവ മരുന്ന് മുന്നറിയിപ്പുകൾ.'}
          </span>
        </div>
        <Link href="/alerts" className="font-semibold text-slate-900 hover:underline flex-shrink-0">
          {lang === 'en' ? 'View Alerts →' : 'മുന്നറിയിപ്പുകൾ →'}
        </Link>
      </div>
    </div>
  );
}
