import React, { useState } from 'react';
import { Receipt, Plus, Settings, Crown, Globe } from 'lucide-react';
import { TRANSLATIONS } from './data/i18n';
import {
  loadRecords,
  loadSettings,
  saveRecords,
  saveSettings,
  incrementDocCounter,
} from './utils/storage';
import HomeView from './components/HomeView';
import EditorView from './components/EditorView';
import PreviewView from './components/PreviewView';
import SettingsView from './components/SettingsView';

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [records, setRecords] = useState(loadRecords);
  const [view, setView] = useState('home'); // 'home' | 'create' | 'edit' | 'preview' | 'settings'
  const [activeId, setActiveId] = useState(null);
  const [proModalOpen, setProModalOpen] = useState(false);

  const lang = settings.language || 'en';
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const activeRecord = records.find((r) => r.id === activeId) || null;

  const handleSaveSettings = (next) => {
    setSettings(next);
    saveSettings(next);
  };

  const toggleLanguage = () => {
    handleSaveSettings({ ...settings, language: lang === 'en' ? 'zh' : 'en' });
  };

  const handleSaveRecord = (rec, isEditing) => {
    let next;
    if (isEditing) {
      next = records.map((r) => (r.id === rec.id ? rec : r));
    } else {
      incrementDocCounter();
      next = [rec, ...records];
    }
    setRecords(next);
    saveRecords(next);
    setActiveId(rec.id);
    setView('preview');
  };

  const handleDeleteRecord = (id) => {
    const next = records.filter((r) => r.id !== id);
    setRecords(next);
    saveRecords(next);
    setActiveId(null);
    setView('home');
  };

  const handleToggleStatus = (id) => {
    const next = records.map((r) =>
      r.id === id ? { ...r, status: r.status === 'paid' ? 'pending' : 'paid' } : r
    );
    setRecords(next);
    saveRecords(next);
  };

  const handleRestoreBackup = (newSettings, newRecords) => {
    handleSaveSettings(newSettings);
    setRecords(newRecords);
    saveRecords(newRecords);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto min-h-screen max-w-md bg-slate-50 shadow-xl ring-1 ring-slate-200/70 relative flex flex-col">
        {/* Top App Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between bg-white/95 px-4 py-3 backdrop-blur border-b border-slate-200/70">
          <button
            onClick={() => setView('home')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold tracking-tight text-slate-900">
                  {t.appName}
                </span>
                {settings.isPro && (
                  <span className="rounded bg-amber-400 px-1 py-0.5 text-[9px] font-extrabold text-slate-950">
                    PRO
                  </span>
                )}
              </div>
              <p className="text-[10px] font-medium text-slate-500">{t.tagline}</p>
            </div>
          </button>

          <button
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
            title="Switch Language"
          >
            <Globe className="h-3.5 w-3.5" />
            {lang === 'en' ? '中文' : 'EN'}
          </button>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 pt-4">
          {view === 'home' && (
            <HomeView
              records={records}
              settings={settings}
              t={t}
              onOpenRecord={(id) => {
                setActiveId(id);
                setView('preview');
              }}
              onCreateNew={() => setView('create')}
            />
          )}

          {view === 'create' && (
            <EditorView
              initialRecord={null}
              settings={settings}
              t={t}
              onSave={handleSaveRecord}
              onCancel={() => setView('home')}
            />
          )}

          {view === 'edit' && activeRecord && (
            <EditorView
              initialRecord={activeRecord}
              settings={settings}
              t={t}
              onSave={handleSaveRecord}
              onCancel={() => setView('preview')}
            />
          )}

          {view === 'preview' && activeRecord && (
            <PreviewView
              record={activeRecord}
              settings={settings}
              t={t}
              onBack={() => setView('home')}
              onEdit={() => setView('edit')}
              onDelete={handleDeleteRecord}
              onToggleStatus={handleToggleStatus}
              onOpenPro={() => setProModalOpen(true)}
            />
          )}

          {view === 'settings' && (
            <SettingsView
              settings={settings}
              records={records}
              t={t}
              onSaveSettings={handleSaveSettings}
              onRestoreBackup={handleRestoreBackup}
              onOpenPro={() => setProModalOpen(true)}
            />
          )}
        </main>

        {/* Bottom Navigation Bar */}
        <nav className="fixed bottom-0 left-1/2 z-20 flex w-full max-w-md -translate-x-1/2 items-center justify-around border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur">
          <button
            onClick={() => setView('home')}
            className={`flex flex-col items-center gap-0.5 rounded-xl px-5 py-1 text-[11px] font-semibold transition ${
              view === 'home' || view === 'preview'
                ? 'text-teal-700'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Receipt className="h-5 w-5" />
            <span>{t.navHome}</span>
          </button>

          <button
            onClick={() => setView('create')}
            className="-mt-5 flex h-13 w-13 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-lg shadow-teal-700/30 hover:bg-teal-800 active:scale-95 transition"
            aria-label={t.navNew}
          >
            <Plus className="h-7 w-7" />
          </button>

          <button
            onClick={() => setView('settings')}
            className={`flex flex-col items-center gap-0.5 rounded-xl px-5 py-1 text-[11px] font-semibold transition ${
              view === 'settings' ? 'text-teal-700' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Settings className="h-5 w-5" />
            <span>{t.navSettings}</span>
          </button>
        </nav>

        {/* Pro Demo Modal */}
        {proModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                <Crown className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">{t.proModalTitle}</h3>
              <p className="text-xs leading-relaxed text-slate-600">{t.proModalDesc}</p>
              <div className="pt-2 space-y-2">
                <button
                  onClick={() => {
                    handleSaveSettings({ ...settings, isPro: !settings.isPro });
                    setProModalOpen(false);
                  }}
                  className="w-full rounded-xl bg-amber-400 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
                >
                  {settings.isPro ? t.disableDemoPro : t.enableDemoPro}
                </button>
                <button
                  onClick={() => setProModalOpen(false)}
                  className="w-full rounded-xl bg-slate-100 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-200"
                >
                  {t.close}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
