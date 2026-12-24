import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Receipt,
  ChevronRight,
} from 'lucide-react';
import { calcTotals, formatMoney } from '../utils/format';

export default function HomeView({ records, settings, t, onOpenRecord, onCreateNew }) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const defaultCurr = settings.defaultCurrency || 'NGN';

  const stats = useMemo(() => {
    let paid = 0;
    let pending = 0;
    let overdueCount = 0;
    const paidByCurr = {};
    const pendingByCurr = {};

    for (const r of records) {
      const { total } = calcTotals(r);
      const curr = r.currency || defaultCurr;
      if (r.status === 'paid') {
        paidByCurr[curr] = (paidByCurr[curr] || 0) + total;
        if (curr === defaultCurr) paid += total;
      } else {
        pendingByCurr[curr] = (pendingByCurr[curr] || 0) + total;
        if (curr === defaultCurr) pending += total;
        if (r.status === 'overdue') overdueCount += 1;
      }
    }

    const firstPaidCurr = paid > 0 ? defaultCurr : Object.keys(paidByCurr)[0] || defaultCurr;
    const firstPendingCurr = pending > 0 ? defaultCurr : Object.keys(pendingByCurr)[0] || defaultCurr;

    return {
      paidStr: formatMoney(paidByCurr[firstPaidCurr] || 0, firstPaidCurr),
      pendingStr: formatMoney(pendingByCurr[firstPendingCurr] || 0, firstPendingCurr),
      overdueCount,
      paidCount: records.filter((r) => r.status === 'paid').length,
      pendingCount: records.filter((r) => r.status !== 'paid').length,
    };
  }, [records, defaultCurr]);

  const filtered = useMemo(() => {
    return records
      .filter((r) => {
        if (filter !== 'all' && r.status !== filter) return false;
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return (
          (r.customerName || '').toLowerCase().includes(q) ||
          (r.number || '').toLowerCase().includes(q) ||
          (r.items || []).some((it) => (it.name || '').toLowerCase().includes(q))
        );
      })
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [records, filter, query]);

  const statusBadge = (status) => {
    if (status === 'paid') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
          <CheckCircle2 className="h-3 w-3" /> {t.paid}
        </span>
      );
    }
    if (status === 'overdue') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200/70">
          <AlertCircle className="h-3 w-3" /> {t.overdue}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200/70">
        <Clock className="h-3 w-3" /> {t.pending}
      </span>
    );
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-gradient-to-br from-teal-700 to-teal-900 p-4 text-white shadow-sm">
          <div className="flex items-center justify-between text-teal-100 text-xs font-medium">
            <span>{t.totalCollected}</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-300" />
          </div>
          <div className="mt-2 text-lg font-bold tracking-tight truncate">
            {stats.paidStr}
          </div>
          <div className="mt-1 text-[11px] text-teal-200/90">
            {stats.paidCount} {t.paid.toLowerCase()}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{t.totalPending}</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-lg font-bold tracking-tight text-slate-900 truncate">
            {stats.pendingStr}
          </div>
          <div className="mt-1 flex items-center gap-2 text-[11px]">
            <span className="text-slate-500">{stats.pendingCount} {t.pending.toLowerCase()}</span>
            {stats.overdueCount > 0 && (
              <span className="font-semibold text-rose-600">
                · {stats.overdueCount} {t.overdue}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
        />
      </div>

      {/* Status filter pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { key: 'all', label: t.all },
          { key: 'pending', label: t.pending },
          { key: 'overdue', label: t.overdue },
          { key: 'paid', label: t.paid },
        ].map((item) => {
          const active = filter === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setFilter(item.key)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Records list */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200/70">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-700">
            <Receipt className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">{t.noRecords}</h3>
          <p className="mt-1 text-xs text-slate-500">{t.noRecordsSub}</p>
          <button
            onClick={onCreateNew}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-teal-800 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            {t.createFirst}
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((rec) => {
            const { total } = calcTotals(rec);
            return (
              <button
                key={rec.id}
                onClick={() => onOpenRecord(rec.id)}
                className="flex w-full items-center justify-between rounded-2xl bg-white p-3.5 text-left shadow-sm ring-1 ring-slate-200/80 transition hover:ring-teal-400 active:scale-[0.99]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      rec.type === 'receipt'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-teal-50 text-teal-700'
                    }`}
                  >
                    {rec.type === 'receipt' ? (
                      <Receipt className="h-5 w-5" />
                    ) : (
                      <FileText className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-slate-900">
                        {rec.customerName}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                      <span className="font-mono">{rec.number}</span>
                      <span>•</span>
                      <span>{rec.issueDate}</span>
                    </div>
                  </div>
                </div>

                <div className="ml-2 flex shrink-0 items-center gap-2">
                  <div className="text-right">
                    <div className="text-sm font-bold text-slate-900">
                      {formatMoney(total, rec.currency)}
                    </div>
                    <div className="mt-1 flex justify-end">{statusBadge(rec.status)}</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300" />
                </div>
              </button>
            );
          })}
        </div>
      )}

      <p className="text-center text-[11px] text-slate-400 pt-2">{t.demoHint}</p>
    </div>
  );
}
