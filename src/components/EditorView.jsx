import React, { useState } from 'react';
import { Plus, Trash2, ArrowLeft, FileText, Receipt } from 'lucide-react';
import { CURRENCIES } from '../data/currencies';
import { calcTotals, formatMoney } from '../utils/format';
import { nextDocNumber } from '../utils/storage';

const todayStr = () => new Date().toISOString().slice(0, 10);

export default function EditorView({ initialRecord, settings, t, onSave, onCancel }) {
  const isEditing = Boolean(initialRecord);

  const [form, setForm] = useState(() => {
    if (initialRecord) return JSON.parse(JSON.stringify(initialRecord));
    return {
      id: `doc-${Date.now()}`,
      type: 'invoice',
      number: nextDocNumber('invoice'),
      issueDate: todayStr(),
      dueDate: todayStr(),
      currency: settings.defaultCurrency || 'NGN',
      customerName: '',
      customerPhone: '',
      items: [{ name: '', qty: 1, price: '' }],
      discount: 0,
      taxRate: 0,
      status: 'pending',
      paymentNote: settings.defaultPaymentInfo || '',
      createdAt: Date.now(),
    };
  });

  const [error, setError] = useState('');

  const handleTypeChange = (newType) => {
    setForm((prev) => ({
      ...prev,
      type: newType,
      number: isEditing ? prev.number : nextDocNumber(newType),
      status: !isEditing && newType === 'receipt' ? 'paid' : prev.status,
    }));
  };

  const updateItem = (idx, field, val) => {
    setForm((prev) => {
      const items = [...prev.items];
      items[idx] = { ...items[idx], [field]: val };
      return { ...prev, items };
    });
  };

  const addItem = () => {
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, { name: '', qty: 1, price: '' }],
    }));
  };

  const removeItem = (idx) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((_, i) => i !== idx) : prev.items,
    }));
  };

  const totals = calcTotals(form);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.customerName.trim()) {
      setError(t.customerRequired);
      return;
    }
    const validItems = form.items.filter((it) => it.name.trim() && Number(it.price) >= 0);
    if (validItems.length === 0) {
      setError(t.itemRequired);
      return;
    }
    setError('');
    onSave(
      {
        ...form,
        customerName: form.customerName.trim(),
        items: validItems.map((it) => ({
          name: it.name.trim(),
          qty: Number(it.qty) || 1,
          price: Number(it.price) || 0,
        })),
        discount: Number(form.discount) || 0,
        taxRate: Number(form.taxRate) || 0,
      },
      isEditing
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pb-24">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl bg-white p-2 text-slate-600 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <h2 className="text-base font-bold text-slate-900">
          {isEditing ? t.editBill : t.newBill}
        </h2>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
          {error}
        </div>
      )}

      {/* Document Type & Meta */}
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 space-y-3.5">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-600">{t.billType}</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleTypeChange('invoice')}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition ${
                form.type === 'invoice'
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <FileText className="h-4 w-4" /> {t.invoice}
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('receipt')}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition ${
                form.type === 'receipt'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Receipt className="h-4 w-4" /> {t.receipt}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.docNumber}</label>
            <input
              type="text"
              value={form.number}
              onChange={(e) => setForm({ ...form, number: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.currency}</label>
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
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

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.issueDate}</label>
            <input
              type="date"
              value={form.issueDate}
              onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.dueDate}</label>
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-600">{t.status}</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { key: 'paid', label: t.paid, activeCls: 'bg-emerald-600 text-white' },
              { key: 'pending', label: t.pending, activeCls: 'bg-amber-500 text-white' },
              { key: 'overdue', label: t.overdue, activeCls: 'bg-rose-600 text-white' },
            ].map((st) => (
              <button
                key={st.key}
                type="button"
                onClick={() => setForm({ ...form, status: st.key })}
                className={`rounded-xl py-2 text-xs font-semibold transition ${
                  form.status === st.key
                    ? st.activeCls
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Customer Info */}
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {t.customerInfo}
        </h3>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">{t.customerName}</label>
          <input
            type="text"
            value={form.customerName}
            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            placeholder={t.customerNamePh}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">{t.customerPhone}</label>
          <input
            type="tel"
            value={form.customerPhone}
            onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
            placeholder={t.customerPhonePh}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Line Items */}
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.items}</h3>
        <div className="space-y-3">
          {form.items.map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70 space-y-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => updateItem(idx, 'name', e.target.value)}
                  placeholder={t.itemNamePh}
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
                />
                {form.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-medium text-slate-500">{t.qty}</label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={item.qty}
                    onChange={(e) => updateItem(idx, 'qty', e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-medium text-slate-500">{t.price}</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={item.price}
                    onChange={(e) => updateItem(idx, 'price', e.target.value)}
                    placeholder="0"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addItem}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-teal-400 bg-teal-50/50 py-2.5 text-xs font-semibold text-teal-700 hover:bg-teal-50"
        >
          <Plus className="h-4 w-4" /> {t.addItem}
        </button>
      </div>

      {/* Discount, Tax & Payment Note */}
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.discount}</label>
            <input
              type="number"
              min="0"
              step="any"
              value={form.discount}
              onChange={(e) => setForm({ ...form, discount: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.tax}</label>
            <input
              type="number"
              min="0"
              step="any"
              value={form.taxRate}
              onChange={(e) => setForm({ ...form, taxRate: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">{t.paymentNote}</label>
          <textarea
            rows={2}
            value={form.paymentNote}
            onChange={(e) => setForm({ ...form, paymentNote: e.target.value })}
            placeholder={t.paymentNotePh}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        <div className="rounded-xl bg-slate-50 p-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600">{t.total}</span>
          <span className="text-lg font-extrabold text-teal-800">
            {formatMoney(totals.total, form.currency)}
          </span>
        </div>
      </div>

      <button
        type="submit"
        className="w-full rounded-2xl bg-teal-700 py-3.5 text-sm font-bold text-white shadow-md shadow-teal-700/20 hover:bg-teal-800 active:scale-[0.99]"
      >
        {t.saveAndPreview}
      </button>
    </form>
  );
}
