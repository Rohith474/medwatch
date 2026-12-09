'use client';
import { useState } from 'react';
import { searchDrug, SearchResult } from '@/lib/api';
import Link from 'next/link';
import CameraScanner from '@/components/CameraScanner';
import { useLang } from '@/lib/i18n';

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bg: string; border: string; badgeClass: string; severity: string }
> = {
  NSQ_FOUND: {
    label: 'NSQ FOUND',
    color: 'text-red-700',
    bg: 'bg-red-50',
    border: 'border-red-300',
    badgeClass: 'bg-red-700 text-white',
    severity: 'CRITICAL — Batch Failed Lab Quality Test. Do not use.',
  },
  SPURIOUS_DRUG: {
    label: 'SPURIOUS DRUG',
    color: 'text-orange-700',
    bg: 'bg-orange-50',
    border: 'border-orange-300',
    badgeClass: 'bg-orange-600 text-white',
    severity: 'CRITICAL — Fake / Counterfeit Drug Identified. Report immediately.',
  },
  ADULTERATED: {
    label: 'ADULTERATED',
    color: 'text-amber-800',
    bg: 'bg-amber-50',
    border: 'border-amber-300',
    badgeClass: 'bg-amber-600 text-white',
    severity: 'CRITICAL — Drug Contains Harmful Substances. Stop use immediately.',
  },
  MISBRANDED: {
    label: 'MISBRANDED',
    color: 'text-pink-700',
    bg: 'bg-pink-50',
    border: 'border-pink-300',
    badgeClass: 'bg-pink-600 text-white',
    severity: 'STANDARD — Incorrect Label or Identity. Do not use.',
  },
  NO_ADVERSE_REPORT: {
    label: 'NO ADVERSE REPORT FOUND',
    color: 'text-slate-800',
    bg: 'bg-slate-50',
    border: 'border-slate-300',
    badgeClass: 'bg-neutral-900 text-white',
    severity: 'Not in any failed list. Note: This is NOT a quality clearance.',
  },
  DATA_UNAVAILABLE: {
    label: 'DATA UNAVAILABLE',
    color: 'text-slate-700',
    bg: 'bg-slate-50',
    border: 'border-slate-300',
    badgeClass: 'bg-slate-600 text-white',
    severity: 'Insufficient input to match a batch record.',
  },
};

export default function SearchPage() {
  const [batchNo, setBatchNo] = useState('');
  const [drugName, setDrugName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const { t } = useLang();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchNo.trim() && !drugName.trim()) {
      setError('Please enter a batch number or drug name.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await searchDrug(batchNo.trim(), drugName.trim());
      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Search failed.');
    } finally {
      setLoading(false);
    }
  };

  const cfg = result ? STATUS_CONFIG[result.status] || STATUS_CONFIG.DATA_UNAVAILABLE : null;

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 text-slate-900">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('search_title_1')} {t('search_title_2')}</h1>
          <p className="text-sm text-slate-500 mt-1">{t('search_subtitle')}</p>
        </div>

        {/* Search Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                  {t('label_batch')}
                </label>
                <input
                  type="text"
                  value={batchNo}
                  onChange={(e) => setBatchNo(e.target.value)}
                  placeholder="e.g. CIP2024001"
                  className="w-full border border-slate-300 focus:border-cyan-700 focus:outline-none rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                  {t('label_drug')}
                </label>
                <input
                  type="text"
                  value={drugName}
                  onChange={(e) => setDrugName(e.target.value)}
                  placeholder="e.g. Paracip 500"
                  className="w-full border border-slate-300 focus:border-cyan-700 focus:outline-none rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-2.5 text-xs font-medium">
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Checking...' : t('btn_verify_now')}
              </button>
              <button
                type="button"
                onClick={() => setShowScanner((s) => !s)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-sm font-semibold transition-colors cursor-pointer"
              >
                {showScanner ? 'Close Scanner' : 'Scan QR / Barcode'}
              </button>
            </div>
          </form>

          {showScanner && (
            <div className="mt-5 pt-5 border-t border-slate-200">
              <CameraScanner
                onDetected={(data) => {
                  if (data.batch) setBatchNo(data.batch);
                  if (data.drug) setDrugName(data.drug);
                  setShowScanner(false);
                }}
                onClose={() => setShowScanner(false)}
              />
            </div>
          )}

          {/* Sample test chips */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Try sample:</span>
            {[
              { b: 'CIP2024001', d: 'Paracip' },
              { b: 'AZT2024099', d: 'Azithral' },
              { b: 'MET2024200', d: 'Metformin SR' },
            ].map((s) => (
              <button
                key={s.b}
                type="button"
                onClick={() => {
                  setBatchNo(s.b);
                  setDrugName(s.d);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-mono text-xs cursor-pointer"
              >
                {s.d} ({s.b})
              </button>
            ))}
          </div>
        </div>

        {/* Result Card */}
        {result && cfg && (
          <div className={`bg-white border-2 ${cfg.border} rounded-2xl p-6 shadow-xs space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className={`px-3 py-1 rounded-lg text-xs font-bold tracking-wider uppercase ${cfg.badgeClass}`}>
                {cfg.label}
              </span>
              <span className="text-xs text-slate-500 font-medium">Kerala Drug Control &amp; CDSCO</span>
            </div>

            <p className={`text-sm font-semibold ${cfg.color}`}>{cfg.severity}</p>

            {result.drug_name && (
              <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-sm">
                <div>
                  <div className="text-[11px] font-semibold uppercase text-slate-400">Medicine</div>
                  <div className="font-semibold text-slate-900">{result.drug_name}</div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase text-slate-400">Batch Number</div>
                  <div className="font-mono font-semibold text-slate-900">{result.batch_number}</div>
                </div>
                {result.manufacturer && (
                  <div>
                    <div className="text-[11px] font-semibold uppercase text-slate-400">Manufacturer</div>
                    <div className="text-slate-700">{result.manufacturer}</div>
                  </div>
                )}
                {result.lab_name && (
                  <div>
                    <div className="text-[11px] font-semibold uppercase text-slate-400">Testing Lab</div>
                    <div className="text-slate-700">{result.lab_name}</div>
                  </div>
                )}
                {result.action_taken && (
                  <div className="sm:col-span-2">
                    <div className="text-[11px] font-semibold uppercase text-slate-400">Action / Reason</div>
                    <div className="text-slate-700">{result.action_taken}</div>
                  </div>
                )}
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <Link
                href={`/report?drug=${encodeURIComponent(result.drug_name || drugName)}&batch=${encodeURIComponent(result.batch_number || batchNo)}`}
                className="text-xs font-semibold text-slate-700 hover:text-slate-900 underline"
              >
                Report This Medicine →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
