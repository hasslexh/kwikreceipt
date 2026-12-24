import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import {
  ArrowLeft,
  Download,
  FileDown,
  MessageCircle,
  Copy,
  Check,
  Edit3,
  Trash2,
  CheckCircle2,
  Clock,
  Crown,
} from 'lucide-react';
import {
  calcTotals,
  formatMoney,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
} from '../utils/format';

export default function PreviewView({
  record,
  settings,
  t,
  onBack,
  onEdit,
  onDelete,
  onToggleStatus,
  onOpenPro,
}) {
  const captureRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [copied, setCopied] = useState(false);

  const totals = calcTotals(record);
  const waMsg = buildWhatsAppMessage(record, settings, t);
  const waUrl = buildWhatsAppUrl(record.customerPhone, waMsg);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const renderCanvas = async () => {
    if (!captureRef.current) return null;
    return await html2canvas(captureRef.current, {
      scale: 2.5,
      useCORS: true,
      backgroundColor: '#ffffff',
    });
  };

  const handleSaveImage = async () => {
    setBusy(true);
    try {
      const canvas = await renderCanvas();
      if (!canvas) return;
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${record.number || 'KwikReceipt'}.png`;
      a.click();
      showToast(t.imageSaved);
    } finally {
      setBusy(false);
    }
  };

  const handleExportPdf = async () => {
    setBusy(true);
    try {
      const canvas = await renderCanvas();
      if (!canvas) return;
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'a4',
      });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const margin = 36;
      const imgWidth = pdfWidth - margin * 2;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', margin, 32, imgWidth, imgHeight);
      pdf.save(`${record.number || 'KwikReceipt'}.pdf`);
      showToast(t.pdfSaved);
    } finally {
      setBusy(false);
    }
  };

  const handleCopyReminder = async () => {
    try {
      await navigator.clipboard.writeText(waMsg);
      setCopied(true);
      showToast(t.copied);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast(t.copied);
    }
  };

  const statusColor =
    record.status === 'paid'
      ? 'border-emerald-600 text-emerald-700 bg-emerald-50'
      : record.status === 'overdue'
      ? 'border-rose-600 text-rose-700 bg-rose-50'
      : 'border-amber-500 text-amber-700 bg-amber-50';

  const statusText =
    record.status === 'paid' ? t.paid : record.status === 'overdue' ? t.overdue : t.pending;

  return (
    <div className="space-y-4 pb-24">
      {/* Header actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="rounded-xl bg-white p-2 text-slate-600 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h2 className="text-base font-bold text-slate-900">{t.previewTitle}</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={onEdit}
            className="rounded-xl bg-white p-2 text-slate-600 shadow-sm ring-1 ring-slate-200 hover:text-teal-700"
            title={t.edit}
          >
            <Edit3 className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              if (window.confirm(t.confirmDelete)) onDelete(record.id);
            }}
            className="rounded-xl bg-white p-2 text-slate-600 shadow-sm ring-1 ring-slate-200 hover:text-rose-600"
            title={t.delete}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl bg-slate-900 px-3.5 py-2 text-center text-xs font-medium text-white shadow-sm">
          {toast}
        </div>
      )}

      {/* Printable / Capturable Receipt Card */}
      <div
        id="receipt-capture"
        ref={captureRef}
        className="overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-slate-200"
      >
        {/* Top Accent Band */}
        <div className="h-2 w-full bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-500" />

        <div className="p-5 space-y-5">
          {/* Business Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              {settings.logoDataUrl && (
                <img
                  src={settings.logoDataUrl}
                  alt="logo"
                  className="h-12 w-12 rounded-xl object-cover ring-1 ring-slate-200"
                />
              )}
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {settings.businessName || 'My Business'}
                </h3>
                {settings.businessAddress && (
                  <p className="text-xs text-slate-500">{settings.businessAddress}</p>
                )}
                {settings.businessPhone && (
                  <p className="text-xs text-slate-500">{settings.businessPhone}</p>
                )}
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-xs font-bold uppercase tracking-widest text-teal-700">
                {record.type === 'receipt' ? t.receipt : t.invoice}
              </div>
              <div className="mt-0.5 font-mono text-xs font-semibold text-slate-700">
                #{record.number}
              </div>
              <span
                className={`mt-2 inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${statusColor}`}
              >
                {statusText}
              </span>
            </div>
          </div>

          <hr className="border-dashed border-slate-200" />

          {/* Bill To & Dates */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {t.billTo}
              </div>
              <div className="mt-1 text-sm font-bold text-slate-900">{record.customerName}</div>
              {record.customerPhone && (
                <div className="text-slate-500">{record.customerPhone}</div>
              )}
            </div>
            <div className="text-right space-y-1">
              <div>
                <span className="text-slate-400">{t.issueDate}: </span>
                <span className="font-medium text-slate-800">{record.issueDate}</span>
              </div>
              {record.type === 'invoice' && record.dueDate && (
                <div>
                  <span className="text-slate-400">{t.dueDate}: </span>
                  <span className="font-medium text-slate-800">{record.dueDate}</span>
                </div>
              )}
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200/80">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold">{t.items}</th>
                  <th className="px-2 py-2 text-center font-semibold">{t.qty}</th>
                  <th className="px-3 py-2 text-right font-semibold">{t.total}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(record.items || []).map((it, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-2.5 text-slate-800 font-medium">
                      <div>{it.name}</div>
                      <div className="text-[10px] text-slate-400 font-normal">
                        {formatMoney(it.price, record.currency)} each
                      </div>
                    </td>
                    <td className="px-2 py-2.5 text-center text-slate-600">{it.qty}</td>
                    <td className="px-3 py-2.5 text-right font-semibold text-slate-900">
                      {formatMoney((Number(it.qty) || 0) * (Number(it.price) || 0), record.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>{t.subtotal}</span>
              <span>{formatMoney(totals.subtotal, record.currency)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>{t.discount}</span>
                <span>- {formatMoney(totals.discount, record.currency)}</span>
              </div>
            )}
            {totals.tax > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>
                  {t.tax} ({record.taxRate}%)
                </span>
                <span>{formatMoney(totals.tax, record.currency)}</span>
              </div>
            )}
            <div className="mt-2 flex items-center justify-between rounded-xl bg-teal-50 px-3.5 py-3">
              <span className="text-xs font-bold uppercase tracking-wide text-teal-900">
                {record.status === 'paid' ? t.amountPaid : t.amountDue}
              </span>
              <span className="text-xl font-extrabold text-teal-800">
                {formatMoney(totals.total, record.currency)}
              </span>
            </div>
          </div>

          {/* Payment Details */}
          {record.paymentNote && (
            <div className="rounded-xl bg-slate-50 p-3 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {t.paymentDetails}
              </div>
              <p className="mt-1 whitespace-pre-line text-slate-700 leading-relaxed">
                {record.paymentNote}
              </p>
            </div>
          )}

          <p className="text-center text-xs font-medium text-slate-400">{t.thankYou}</p>

          {/* Viral Watermark (Free tier) */}
          {!settings.isPro && (
            <div className="border-t border-dashed border-slate-200 pt-3 text-center">
              <span className="text-[10px] font-medium text-slate-400">{t.poweredBy}</span>
            </div>
          )}
        </div>
      </div>

      {/* Pro Upsell Watermark Hint */}
      {!settings.isPro && (
        <button
          onClick={onOpenPro}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-50 py-2 text-xs font-semibold text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100"
        >
          <Crown className="h-3.5 w-3.5" /> {t.removeWatermark}
        </button>
      )}

      {/* Primary Action Buttons */}
      <div className="space-y-2.5">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-[#1fb85a] active:scale-[0.99]"
        >
          <MessageCircle className="h-5 w-5" />
          {t.sendWhatsApp}
        </a>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={handleSaveImage}
            disabled={busy}
            className="flex items-center justify-center gap-2 rounded-xl bg-teal-700 py-3 text-xs font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            {busy ? t.generating : t.saveImage}
          </button>
          <button
            onClick={handleExportPdf}
            disabled={busy}
            className="flex items-center justify-center gap-2 rounded-xl bg-slate-800 py-3 text-xs font-bold text-white shadow-sm hover:bg-slate-900 disabled:opacity-60"
          >
            <FileDown className="h-4 w-4" />
            {busy ? t.generating : t.exportPdf}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={handleCopyReminder}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-white py-2.5 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            {copied ? t.copied : t.copyReminder}
          </button>
          <button
            onClick={() => onToggleStatus(record.id)}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-white py-2.5 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
          >
            {record.status === 'paid' ? (
              <>
                <Clock className="h-4 w-4 text-amber-500" /> {t.markPending}
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {t.markPaid}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
