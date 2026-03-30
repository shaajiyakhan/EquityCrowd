import { useState } from 'react';
import type { Campaign } from '../../../features/campaign/campaignSlice';

interface CampaignFormProps {
  onSubmit: (data: Partial<Campaign>) => void;
  loading: boolean;
  error: string | null;
  initialData?: Campaign;
}

const SECTORS = [
  'Technology', 'Healthcare', 'Finance',
  'Energy', 'Real Estate', 'Education', 'Other',
];

function Field({
  label, required, hint, children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="cf-field">
      <label className="cf-label">
        {label}
        {required && <span className="cf-label-required">*</span>}
        {hint && <span className="cf-label-hint">({hint})</span>}
      </label>
      {children}
    </div>
  );
}

const fmt = (d?: string): string => {
  if (!d) return '';
  const date = new Date(d);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
};

const toUTCISO = (localStr: string): string => {
  const [datePart, timePart] = localStr.split('T');
  const [year, month, day]   = datePart.split('-').map(Number);
  const [hour, minute]       = timePart.split(':').map(Number);
  return new Date(year, month - 1, day, hour, minute).toISOString();
};

export default function CampaignForm({ onSubmit, loading, error, initialData }: CampaignFormProps) {
  const [form, setForm] = useState({
    title:              initialData?.title              ?? '',
    description:        initialData?.description        ?? '',
    sector:             initialData?.sector             ?? '',
    goalAmount:         initialData?.goalAmount         ?? '',
    minSuccessAmount:   initialData?.minSuccessAmount   ?? '',
    sharePrice:         initialData?.sharePrice         ?? '',
    totalSharesOffered: initialData?.totalSharesOffered ?? '',
    minInvestment:      initialData?.minInvestment      ?? '',
    maxInvestment:      initialData?.maxInvestment      ?? '',
    startAt:            fmt(initialData?.startAt),
    endAt:              fmt(initialData?.endAt),
  });

  const set = (key: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title:              form.title,
      description:        form.description,
      sector:             form.sector,
      thumbnailUrl:       null,
      goalAmount:         parseFloat(form.goalAmount as string),
      minSuccessAmount:   parseFloat(form.minSuccessAmount as string),
      sharePrice:         parseFloat(form.sharePrice as string),
      totalSharesOffered: parseInt(form.totalSharesOffered as string, 10),
      minInvestment:      parseFloat(form.minInvestment as string),
      maxInvestment:      form.maxInvestment ? parseFloat(form.maxInvestment as string) : null,
      startAt:            toUTCISO(form.startAt),
      endAt:              toUTCISO(form.endAt),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="cf-error">⚠️ {error}</div>
      )}

      {/* Basic Info */}
      <div className="cf-section">
        <p className="cf-section-label">Basic Information</p>
        <div className="cf-fields-col">
          <Field label="Campaign Title" required>
            <input
              className="cf-input"
              value={form.title}
              onChange={set('title')}
              required
              placeholder="e.g. GreenTech Series A"
            />
          </Field>

          <Field label="Description">
            <textarea
              className="cf-input cf-textarea"
              value={form.description}
              onChange={set('description')}
              rows={3}
              placeholder="Describe your campaign, business model, and use of funds…"
            />
          </Field>

          <Field label="Sector" required>
            <select className="cf-input" value={form.sector} onChange={set('sector')} required>
              <option value="">Select a sector</option>
              {SECTORS.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      {/* Financials */}
      <div className="cf-section">
        <p className="cf-section-label">Financials</p>
        <div className="cf-fields-grid">
          <Field label="Goal Amount (₹)" required>
            <input
              className="cf-input" type="number" min="1"
              value={form.goalAmount} onChange={set('goalAmount')} required
            />
          </Field>

          <Field label="Min Success Amount (₹)" required>
            <input
              className="cf-input" type="number" min="1"
              value={form.minSuccessAmount} onChange={set('minSuccessAmount')} required
            />
          </Field>

          <Field label="Share Price (₹)" required>
            <input
              className="cf-input" type="number" min="0.01" step="0.01"
              value={form.sharePrice} onChange={set('sharePrice')} required
            />
          </Field>

          <Field label="Total Shares Offered" required>
            <input
              className="cf-input" type="number" min="1"
              value={form.totalSharesOffered} onChange={set('totalSharesOffered')} required
            />
          </Field>

          <Field label="Min Investment (₹)" required>
            <input
              className="cf-input" type="number" min="1"
              value={form.minInvestment} onChange={set('minInvestment')} required
            />
          </Field>

          <Field label="Max Investment (₹)">
            <input
              className="cf-input" type="number" min="1"
              value={form.maxInvestment} onChange={set('maxInvestment')}
            />
          </Field>
        </div>
      </div>

      {/* Timeline */}
      <div className="cf-section cf-section--last">
        <p className="cf-section-label">Timeline</p>
        <div className="cf-fields-grid">
          <Field label="Start Date" required>
            <input
              className="cf-input" type="datetime-local"
              value={form.startAt} onChange={set('startAt')} required
            />
          </Field>

          <Field label="End Date" required>
            <input
              className="cf-input" type="datetime-local"
              value={form.endAt} onChange={set('endAt')} required
            />
          </Field>
        </div>
      </div>

      {/* Submit */}
      <div className="cf-submit-wrap">
        <button type="submit" disabled={loading} className="cf-submit-btn">
          {loading ? 'Saving…' : initialData ? 'Update Campaign' : 'Create Campaign'}
        </button>
      </div>
    </form>
  );
}