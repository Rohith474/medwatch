'use client';
import { useEffect, useState } from 'react';
import { autocompleteSearch, AutocompleteSuggestion, searchDrug, SearchResult } from '@/lib/api';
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
  const [batchSuggestions, setBatchSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [drugSuggestions, setDrugSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [activeDropdown, setActiveDropdown] = useState<'batch' | 'drug' | null>(null);
  const { t } = useLang();

  useEffect(() => {
    if (activeDropdown !== 'batch' || !batchNo.trim()) {
      setBatchSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      const items = await autocompleteSearch(batchNo, 'batch');
      setBatchSuggestions(items);
    }, 200);
    return () => clearTimeout(timer);
  }, [batchNo, activeDropdown]);

  useEffect(() => {
    if (activeDropdown !== 'drug' || !drugName.trim()) {
      setDrugSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      const items = await autocompleteSearch(drugName, 'drug');
      setDrugSuggestions(items);
    }, 200);
    return () => clearTimeout(timer);
  }, [drugName, activeDropdown]);

  const handleSelectSuggestion = (s: AutocompleteSuggestion) => {
    setBatchNo(s.batch_no);
    setDrugName(s.brand_name);
    setActiveDropdown(null);
    setBatchSuggestions([]);
    setDrugSuggestions([]);
  };

  const handlePrintSlip = () => {
    if (!result || !cfg) return;
    const win = window.open('', '_blank', 'width=800,height=650');
    if (!win) return;
    const verifiedAt = new Date().toLocaleString();
    const medicine = result.drug_name || drugName || 'N/A';
    const batch = result.batch_number || batchNo || 'N/A';
    const manufacturer =
      result.manufacturer ||
      (result as unknown as { manufacturer_name?: string }).manufacturer_name ||
      'N/A';
    const source = (result as unknown as { source?: string }).source || 'Kerala Drug Control & CDSCO';
    const action = result.action_taken || 'N/A';

    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>PharmCheck Verification Slip - ${batch}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 32px; color: #0f172a; }
    .header { border-bottom: 2px solid #0e7490; padding-bottom: 12px; margin-bottom: 20px; }
    .brand { font-size: 20px; font-weight: 800; color: #0e7490; }
    .sub { font-size: 12px; color: #475569; margin-top: 2px; }
    .badge { display: inline-block; padding: 6px 12px; border-radius: 6px; font-weight: 700; font-size: 13px; background: #f1f5f9; border: 1px solid #cbd5e1; margin-bottom: 12px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; }
    th, td { text-align: left; padding: 10px 12px; border: 1px solid #cbd5e1; font-size: 13px; }
    th { background: #f8fafc; width: 32%; color: #475569; text-transform: uppercase; font-size: 11px; }
    .footer { margin-top: 24px; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 10px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">PharmCheck — Official Verification Slip</div>
    <div class="sub">Kerala Drug Control Department &amp; CDSCO</div>
  </div>
  <div class="badge">${cfg.label}</div>
  <p style="font-size:13px;margin:0 0 14px 0;"><strong>Assessment:</strong> ${cfg.severity}</p>
  <table>
    <tr><th>Date &amp; Time</th><td>${verifiedAt}</td></tr>
    <tr><th>Medicine Name</th><td>${medicine}</td></tr>
    <tr><th>Batch Number</th><td>${batch}</td></tr>
    <tr><th>Manufacturer</th><td>${manufacturer}</td></tr>
    <tr><th>Result</th><td>${cfg.label}</td></tr>
    <tr><th>Action / Reason</th><td>${action}</td></tr>
    <tr><th>Data Source</th><td>${source}</td></tr>
  </table>
  <div class="footer">
    Generated by PharmCheck for complaints, clinic records, and stock return verification.
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    win.document.close();
  };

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

  const statusKey = result?.result?.result_status || result?.status || 'DATA_UNAVAILABLE';
  const cfg = result ? STATUS_CONFIG[statusKey] || STATUS_CONFIG.DATA_UNAVAILABLE : null;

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
              <div className="relative">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                  {t('label_batch')}
                </label>
                <input
                  type="text"
                  value={batchNo}
                  onFocus={() => setActiveDropdown('batch')}
                  onBlur={() => setTimeout(() => setActiveDropdown(null), 150)}
                  onChange={(e) => {
                    setBatchNo(e.target.value);
                    setActiveDropdown('batch');
                  }}
                  placeholder="e.g. CIP2024001"
                  className="w-full border border-slate-300 focus:border-cyan-700 focus:outline-none rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
                />
                {activeDropdown === 'batch' && batchSuggestions.length > 0 && (
                  <ul className="absolute z-20 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-56 overflow-y-auto divide-y divide-slate-100">
                    {batchSuggestions.map((s) => (
                      <li key={`${s.batch_no}-${s.brand_name}`}>
                        <button
                          type="button"
                          onMouseDown={() => handleSelectSuggestion(s)}
                          className="w-full text-left px-3.5 py-2 hover:bg-cyan-50 text-sm flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="font-mono font-semibold text-slate-900">{s.batch_no}</span>
                          <span className="text-xs text-slate-500 truncate">{s.brand_name}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="relative">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                  {t('label_drug')}
                </label>
                <input
                  type="text"
                  value={drugName}
                  onFocus={() => setActiveDropdown('drug')}
                  onBlur={() => setTimeout(() => setActiveDropdown(null), 150)}
                  onChange={(e) => {
                    setDrugName(e.target.value);
                    setActiveDropdown('drug');
                  }}
                  placeholder="e.g. Paracip 500"
                  className="w-full border border-slate-300 focus:border-cyan-700 focus:outline-none rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
                />
                {activeDropdown === 'drug' && drugSuggestions.length > 0 && (
                  <ul className="absolute z-20 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-56 overflow-y-auto divide-y divide-slate-100">
                    {drugSuggestions.map((s) => (
                      <li key={`${s.batch_no}-${s.brand_name}`}>
                        <button
                          type="button"
                          onMouseDown={() => handleSelectSuggestion(s)}
                          className="w-full text-left px-3.5 py-2 hover:bg-cyan-50 text-sm flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="font-semibold text-slate-900">
                            {s.brand_name}
                            {s.generic_name ? <span className="text-xs font-normal text-slate-500 ml-1.5">({s.generic_name})</span> : null}
                          </span>
                          <span className="font-mono text-xs text-slate-500">{s.batch_no}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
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

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <Link
                href={`/report?drug=${encodeURIComponent(result.drug_name || drugName)}&batch=${encodeURIComponent(result.batch_number || batchNo)}`}
                className="text-xs font-semibold text-slate-700 hover:text-slate-900 underline"
              >
                Report This Medicine →
              </Link>
              <button
                type="button"
                onClick={handlePrintSlip}
                className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                Print / Save Verification Slip (PDF)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
