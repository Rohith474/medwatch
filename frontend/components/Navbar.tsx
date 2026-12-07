'use client';
import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import EnableAlertsButton from './EnableAlertsButton';
import { useLang } from '@/lib/i18n';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { lang, toggleLang, t } = useLang();
  const pathname = usePathname();

  // Hide public navbar inside staff portal (StaffLayout has its own sidebar + header)
  if (pathname?.startsWith('/staff') && pathname !== '/staff/login' && pathname !== '/staff/register') {
    return null;
  }

  const links = [
    { href: '/', label: t('nav_home') },
    { href: '/search', label: t('nav_verify') },
    { href: '/alerts', label: t('nav_alerts') },
    { href: '/regulations', label: t('nav_regulations') },
    { href: '/report', label: t('nav_report') },
  ];

  return (
    <nav className="bg-white text-slate-900 border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
          <span className="w-7 h-7 rounded-lg bg-teal-700 text-white flex items-center justify-center font-black text-sm">
            +
          </span>
          <div className="leading-none">
            <span className="text-base font-bold tracking-tight text-slate-900">MEDWATCH</span>
            <div className="text-[10px] text-slate-500 font-medium tracking-wide uppercase mt-0.5">
              Kerala Drug Control
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-1">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'text-teal-700 border-b-2 border-teal-700 font-semibold'
                    : 'text-slate-600 hover:text-teal-700'
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="hidden lg:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleLang}
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            {lang === 'en' ? 'ML' : 'EN'}
          </button>
          <EnableAlertsButton compact />
          <Link
            href="/staff/login"
            className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors"
          >
            Staff Portal
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <div className="space-y-1.5">
            <div className={`w-5 h-0.5 bg-slate-900 transition-all ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <div className={`w-5 h-0.5 bg-slate-900 transition-all ${menuOpen ? 'opacity-0' : ''}`} />
            <div className={`w-5 h-0.5 bg-slate-900 transition-all ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </div>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-slate-200 py-3 px-4 flex flex-col gap-1 text-sm bg-white">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMenuOpen(false)}
              className={`px-3 py-2 rounded-lg font-medium ${
                pathname === l.href ? 'bg-teal-700 text-white' : 'text-slate-700 hover:bg-teal-50'
              }`}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/staff/login"
            onClick={() => setMenuOpen(false)}
            className="px-3 py-2 rounded-lg font-medium text-slate-700 hover:bg-slate-100"
          >
            Staff Portal
          </Link>
          <div className="pt-2 mt-1 border-t border-slate-100 flex items-center gap-2">
            <button
              type="button"
              onClick={() => { toggleLang(); setMenuOpen(false); }}
              className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700"
            >
              {lang === 'en' ? 'മലയാളം (ML)' : 'English (EN)'}
            </button>
            <EnableAlertsButton compact />
          </div>
        </div>
      )}
    </nav>
  );
}
