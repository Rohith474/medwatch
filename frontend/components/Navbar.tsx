'use client';
import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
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
          <svg className="w-7 h-7 text-cyan-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 3h6v3H9z" />
            <path d="M7 6h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
            <path d="M12 11v6M9 14h6" />
          </svg>
          <div className="leading-none">
            <span className="text-lg font-black italic tracking-tight text-slate-950">PharmCheck</span>
            <div className="text-[9px] text-slate-500 font-semibold tracking-widest uppercase mt-0.5">
              Kerala Drug Control
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-6">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`py-2 text-sm font-medium transition-colors ${active
                    ? 'text-cyan-600 border-b-2 border-cyan-600 font-semibold'
                    : 'text-slate-700 hover:text-cyan-600'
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
            className="px-3 py-1.5 rounded-full bg-white hover:border-cyan-500 border border-slate-200 text-xs font-bold text-slate-800 transition-colors cursor-pointer"
          >
            {lang === 'en' ? 'ML' : 'EN'}
          </button>
          <Link
            href="/staff/login"
            className="px-4 py-2 rounded-full bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold transition-colors"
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
              className={`px-3 py-2 rounded-lg font-medium ${pathname === l.href ? 'bg-cyan-600 text-white' : 'text-slate-700 hover:bg-cyan-50'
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
          </div>
        </div>
      )}
    </nav>
  );
}
