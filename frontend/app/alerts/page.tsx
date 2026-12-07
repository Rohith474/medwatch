import { getNotifications, Notification } from '@/lib/api';
import Link from 'next/link';
import EnableAlertsButton from '@/components/EnableAlertsButton';
import { T } from '@/lib/i18n';

function formatSafeDate(val?: string) {
  if (!val) return '';
  const d = new Date(val);
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

const SEVERITY_BADGE: Record<string, string> = {
  CRITICAL: 'bg-red-50 text-red-700 border-red-200',
  STANDARD: 'bg-amber-50 text-amber-700 border-amber-200',
  ADVISORY: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default async function AlertsPage() {
  let notifications: Notification[] = [];
  try {
    notifications = await getNotifications();
  } catch {
    notifications = [];
  }

  const critical = notifications.filter((n) => n.severity === 'CRITICAL');
  const standard = notifications.filter((n) => n.severity === 'STANDARD');
  const advisory = notifications.filter((n) => n.severity === 'ADVISORY');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Clean Header */}
      <section className="bg-white border-b border-slate-200 py-10 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold px-3 py-1 rounded-full mb-3">
              <T k="alerts_badge" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              <T k="alerts_title" />
            </h1>
            <p className="text-sm text-slate-500 mt-1 max-w-2xl">
              <T k="alerts_sub" />
            </p>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <EnableAlertsButton />
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Critical</div>
            <div className="text-2xl font-bold text-red-700 mt-1">{critical.length}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Standard</div>
            <div className="text-2xl font-bold text-amber-700 mt-1">{standard.length}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Advisory</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{advisory.length}</div>
          </div>
        </div>

        {/* Alerts List */}
        {notifications.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
            No active recall alerts at the moment.
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
            {notifications.map((n) => {
              const dateStr = formatSafeDate(n.created_at);
              return (
                <div key={n.id} className="p-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full border ${SEVERITY_BADGE[n.severity] || SEVERITY_BADGE.ADVISORY}`}>
                        {n.severity}
                      </span>
                      {dateStr && <span className="text-xs text-slate-400">{dateStr}</span>}
                    </div>
                    <h2 className="text-base font-bold text-slate-900">{n.title}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{n.body}</p>
                  </div>
                  <Link
                    href="/search"
                    className="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold whitespace-nowrap self-start transition-colors"
                  >
                    Verify Batch →
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
