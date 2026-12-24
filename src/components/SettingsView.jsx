import React, { useRef, useState } from 'react';
import {
  Crown,
  Upload,
  Trash2,
  Download,
  UploadCloud,
  Globe,
  CheckCircle2,
} from 'lucide-react';
import { CURRENCIES } from '../data/currencies';

export default function SettingsView({
  settings,
  records,
  t,
  onSaveSettings,
  onRestoreBackup,
  onOpenPro,
}) {
  const [form, setForm] = useState(settings);
  const [savedMsg, setSavedMsg] = useState('');
  const logoInputRef = useRef(null);
  const backupInputRef = useRef(null);

  const showMsg = (msg) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(''), 2200);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const next = { ...form, logoDataUrl: reader.result };
      setForm(next);
      onSaveSettings(next);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveSettings(form);
    showMsg(t.saved);
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify({ settings, records }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kwikreceipt-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (Array.isArray(parsed.records)) {
          onRestoreBackup(parsed.settings || settings, parsed.records);
          if (parsed.settings) setForm({ ...settings, ...parsed.settings });
          showMsg(t.backupRestored);
        } else {
          showMsg(t.backupError);
        }
      } catch {
        showMsg(t.backupError);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4 pb-24">
      <h2 className="text-base font-bold text-slate-900">{t.businessSettings}</h2>

      {savedMsg && (
        <div className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white">
          <CheckCircle2 className="h-4 w-4" /> {savedMsg}
        </div>
      )}

      {/* Pro Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-4 text-white shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <Crown className="h-4 w-4" />
              {settings.isPro ? t.proActive : 'PRO'}
            </div>
            <h3 className="mt-1 text-sm font-bold">{t.proCardTitle}</h3>
            <p className="mt-1 text-xs text-slate-300 leading-relaxed">{t.proCardDesc}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenPro}
          className="mt-3 w-full rounded-xl bg-amber-400 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
        >
          {settings.isPro ? t.proDemoOff : t.proBtn}
        </button>
      </div>

      {/* Business Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 space-y-3.5"
      >
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-600">{t.logoLabel}</label>
          <div className="flex items-center gap-3">
            {form.logoDataUrl ? (
              <img
                src={form.logoDataUrl}
                alt="logo"
                className="h-12 w-12 rounded-xl object-cover ring-1 ring-slate-200"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold text-slate-400">
                LOGO
              </div>
            )}
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              <Upload className="h-3.5 w-3.5" /> {t.uploadLogo}
            </button>
            {form.logoDataUrl && (
              <button
                type="button"
                onClick={() => setForm({ ...form, logoDataUrl: '' })}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> {t.removeLogo}
              </button>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">{t.businessName}</label>
          <input
            type="text"
            value={form.businessName}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.businessPhone}</label>
            <input
              type="text"
              value={form.businessPhone}
              onChange={(e) => setForm({ ...form, businessPhone: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.defaultCurrency}</label>
            <select
              value={form.defaultCurrency}
              onChange={(e) => setForm({ ...form, defaultCurrency: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">{t.businessAddress}</label>
          <input
            type="text"
            value={form.businessAddress}
            onChange={(e) => setForm({ ...form, businessAddress: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            {t.defaultPaymentInfo}
          </label>
          <textarea
            rows={2}
            value={form.defaultPaymentInfo}
            onChange={(e) => setForm({ ...form, defaultPaymentInfo: e.target.value })}
            placeholder={t.defaultPaymentInfoPh}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1 text-xs font-medium text-slate-600">
            <Globe className="h-3.5 w-3.5" /> {t.language}
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { code: 'en', label: 'English (Global)' },
              { code: 'zh', label: '中文（预览）' },
            ].map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  const next = { ...form, language: lang.code };
                  setForm(next);
                  onSaveSettings(next);
                }}
                className={`rounded-xl py-2 text-xs font-semibold transition ${
                  form.language === lang.code
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-teal-700 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-800"
        >
          {t.saveSettings}
        </button>
      </form>

      {/* Local Data Backup */}
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {t.dataBackup}
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExportBackup}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
          >
            <Download className="h-4 w-4" /> {t.exportJson}
          </button>
          <input
            ref={backupInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportBackup}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => backupInputRef.current?.click()}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
          >
            <UploadCloud className="h-4 w-4" /> {t.importJson}
          </button>
        </div>
      </div>

      <div className="pt-1 text-center text-[11px] text-slate-400">
        <a
          href="./privacy.html"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-teal-700"
        >
          Privacy Policy
        </a>
        <span className="mx-2">•</span>
        <span>KwikReceipt v1.0</span>
      </div>
    </div>
  );
}
