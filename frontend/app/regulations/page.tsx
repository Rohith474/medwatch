import { getRegulations, Regulation } from '@/lib/api';
import { T } from '@/lib/i18n';

function formatSafeDate(val?: string) {
  if (!val) return '';
  const d = new Date(val);
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default async function RegulationsPage() {
  let regulations: Regulation[] = [];
  try {
    regulations = await getRegulations();
  } catch {
    regulations = [];
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Clean Header */}
      <section className="bg-white border-b border-slate-200 py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold px-3 py-1 rounded-full mb-3">
            <T k="reg_official" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
            <T k="reg_title" />
          </h1>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            <T k="reg_sub" />
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-4">
        {regulations.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
            No official circulars published yet.
          </div>
        ) : (
          regulations.map((reg: { id: number; title: string; description?: string; issued_by?: string; issued_on?: string; pdf_url?: string }, idx: number) => {
            const dateStr = formatSafeDate(reg.issued_on);
            return (
              <div key={reg.id || idx} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
                      Circular #{idx + 1}
                    </span>
                    {dateStr && <span className="text-slate-500">{dateStr}</span>}
                    {reg.issued_by && <span className="text-slate-500">• {reg.issued_by}</span>}
                  </div>
                  <h2 className="text-base font-bold text-slate-900">{reg.title}</h2>
                  {reg.description && (
                    <p className="text-sm text-slate-600 leading-relaxed">{reg.description}</p>
                  )}
                </div>
                {reg.pdf_url && reg.pdf_url !== '#' && (
                  <a
                    href={reg.pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold whitespace-nowrap self-start transition-colors"
                  >
                    Open Document →
                  </a>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
