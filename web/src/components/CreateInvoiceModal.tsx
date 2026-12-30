import React, { useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { api } from '../api/client';
import type { Client, Invoice, ProjectListItem } from '../types';
import { formatCurrencyPrecise } from '../utils/format';

interface CreateInvoiceModalProps {
  clients: Client[];
  projects: ProjectListItem[];
  onClose: () => void;
  onCreated: (invoice: Invoice) => void;
  onNotify: (message: string, isError?: boolean) => void;
}

interface LineRow {
  description: string;
  quantity: string;
  unitPrice: string;
}

export const CreateInvoiceModal: React.FC<CreateInvoiceModalProps> = ({
  clients,
  projects,
  onClose,
  onCreated,
  onNotify,
}) => {
  const [clientId, setClientId] = useState<number>(clients[0]?.id ?? 1);
  const [projectId, setProjectId] = useState<string>('');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });
  const [taxRatePct, setTaxRatePct] = useState('0');
  const [notes, setNotes] = useState('Net 30 payment terms. Remit via ACH or wire transfer.');
  const [lines, setLines] = useState<LineRow[]>([
    { description: 'Milestone Engineering & Delivery Services', quantity: '1', unitPrice: '8500' },
  ]);
  const [submitting, setSubmitting] = useState(false);

  const clientProjects = useMemo(
    () => projects.filter((p) => p.clientId === clientId),
    [projects, clientId]
  );

  const subtotal = useMemo(
    () =>
      lines.reduce((sum, row) => {
        const q = Number(row.quantity) || 0;
        const p = Number(row.unitPrice) || 0;
        return sum + q * p;
      }, 0),
    [lines]
  );

  const taxRate = Math.max(0, Math.min(50, Number(taxRatePct) || 0)) / 100;
  const taxAmount = subtotal * taxRate;
  const total = subtotal + taxAmount;

  const updateLine = (idx: number, field: keyof LineRow, value: string) => {
    setLines((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row)));
  };

  const addLine = () => {
    setLines((prev) => [...prev, { description: '', quantity: '1', unitPrice: '2500' }]);
  };

  const removeLine = (idx: number) => {
    if (lines.length <= 1) return;
    setLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validLines = lines
      .filter((l) => l.description.trim() && Number(l.quantity) > 0 && Number(l.unitPrice) > 0)
      .map((l) => ({
        description: l.description.trim(),
        quantity: Number(l.quantity),
        unitPrice: Number(l.unitPrice),
      }));

    if (validLines.length === 0) {
      onNotify('Please enter at least one valid line item.', true);
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.createInvoice({
        clientId,
        projectId: projectId ? Number(projectId) : null,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
        taxRate,
        notes: notes.trim(),
        lineItems: validLines,
      });
      onCreated(created);
      onNotify(`Invoice ${created.invoiceNumber} created and sent for client review.`);
      onClose();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to create invoice', true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal modal-lg" role="dialog" aria-modal="true" aria-label="Create new invoice">
        <div className="modal-header">
          <div>
            <h2 style={{ margin: 0, fontSize: 16.5, fontWeight: 600 }}>Create Client Invoice</h2>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
              Generates a numbered statement with client approval tracking.
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-grid" style={{ marginBottom: 18 }}>
              <div className="form-field">
                <label className="form-label" htmlFor="inv-client">Client</label>
                <select
                  id="inv-client"
                  className="form-select"
                  value={clientId}
                  onChange={(e) => {
                    setClientId(Number(e.target.value));
                    setProjectId('');
                  }}
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="inv-project">Linked Project (Optional)</label>
                <select
                  id="inv-project"
                  className="form-select"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                >
                  <option value="">General Retainer / Advisory</option>
                  {clientProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="inv-due">Due Date</label>
                <input
                  id="inv-due"
                  type="date"
                  className="form-input"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="inv-tax">Tax Rate (%)</label>
                <input
                  id="inv-tax"
                  type="number"
                  min="0"
                  max="50"
                  step="0.5"
                  className="form-input"
                  value={taxRatePct}
                  onChange={(e) => setTaxRatePct(e.target.value)}
                />
              </div>
            </div>

            <div style={{ marginBottom: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="form-label">Line Items</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addLine}>
                  <Plus size={13} /> Add Line
                </button>
              </div>

              <div className="line-items-editor">
                {lines.map((row, idx) => (
                  <div key={idx} className="line-item-row">
                    <input
                      className="form-input"
                      placeholder="Service or milestone description"
                      value={row.description}
                      onChange={(e) => updateLine(idx, 'description', e.target.value)}
                      required
                    />
                    <input
                      type="number"
                      min="0.5"
                      step="0.5"
                      className="form-input tabular-nums"
                      placeholder="Qty"
                      value={row.quantity}
                      onChange={(e) => updateLine(idx, 'quantity', e.target.value)}
                      required
                    />
                    <input
                      type="number"
                      min="1"
                      step="50"
                      className="form-input tabular-nums"
                      placeholder="Unit $"
                      value={row.unitPrice}
                      onChange={(e) => updateLine(idx, 'unitPrice', e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={lines.length <= 1}
                      onClick={() => removeLine(idx)}
                      aria-label="Remove line item"
                      style={{ padding: 0, width: 32 }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: 14,
                  padding: '12px 14px',
                  background: '#f8fafc',
                  borderRadius: 9,
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 24,
                  fontSize: 13,
                }}
              >
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Subtotal: </span>
                  <strong className="tabular-nums">{formatCurrencyPrecise(subtotal)}</strong>
                </div>
                {taxAmount > 0 && (
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Tax: </span>
                    <strong className="tabular-nums">{formatCurrencyPrecise(taxAmount)}</strong>
                  </div>
                )}
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Total: </span>
                  <strong className="tabular-nums" style={{ color: 'var(--accent)', fontSize: 14.5 }}>
                    {formatCurrencyPrecise(total)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="inv-notes">Payment Terms &amp; Notes</label>
              <textarea
                id="inv-notes"
                className="form-textarea"
                style={{ minHeight: 68 }}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Issuing Invoice...' : 'Issue Invoice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
