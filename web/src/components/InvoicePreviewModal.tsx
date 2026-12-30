import React from 'react';
import { CheckCircle2, Printer, X } from 'lucide-react';
import type { Invoice, ViewMode } from '../types';
import { formatCurrencyPrecise, formatDate } from '../utils/format';
import { StatusBadge } from './StatusBadge';

interface InvoicePreviewModalProps {
  invoice: Invoice | null;
  viewMode: ViewMode;
  onClose: () => void;
  onMarkPaid: (invoice: Invoice) => void;
  onApprove: (invoice: Invoice) => void;
}

export const InvoicePreviewModal: React.FC<InvoicePreviewModalProps> = ({
  invoice,
  viewMode,
  onClose,
  onMarkPaid,
  onApprove,
}) => {
  if (!invoice) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal modal-lg printable-invoice-area" role="dialog" aria-modal="true" aria-label="Invoice preview">
        <div className="modal-header no-print">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
              Invoice {invoice.invoiceNumber}
            </h2>
            <StatusBadge value={invoice.status} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => window.print()}
            >
              <Printer size={14} /> Print / Save PDF
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body">
          <div className="invoice-sheet">
            <div className="invoice-sheet-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <div className="brand-mark" style={{ width: 28, height: 28 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M3 12h4l3-7 4 14 3-7h4"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em' }}>
                    ProjectPulse
                  </span>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Professional Services &amp; Delivery Operations<br />
                  548 Market St, Suite 41200, San Francisco, CA 94104<br />
                  billing@projectpulse.example
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  Invoice
                </div>
                <div className="tabular-nums" style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>
                  {invoice.invoiceNumber}
                </div>
                <div style={{ marginTop: 8 }}>
                  <StatusBadge value={invoice.status} />
                </div>
              </div>
            </div>

            <div className="invoice-parties">
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 6 }}>
                  Billed To
                </div>
                <div style={{ fontWeight: 600, fontSize: 14.5 }}>{invoice.clientName}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 3 }}>
                  Attn: {invoice.clientContactName}<br />
                  {invoice.clientContactEmail}<br />
                  {invoice.clientBillingAddress}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, alignContent: 'start' }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                    Issue Date
                  </div>
                  <div style={{ fontWeight: 500, marginTop: 3 }}>{formatDate(invoice.issueDate)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                    Due Date
                  </div>
                  <div style={{ fontWeight: 500, marginTop: 3 }}>{formatDate(invoice.dueDate)}</div>
                </div>
                {invoice.projectName && (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                      Engagement
                    </div>
                    <div style={{ fontWeight: 500, marginTop: 3 }}>{invoice.projectName}</div>
                  </div>
                )}
                {invoice.paidDate && (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--success-text)' }}>
                      Paid On
                    </div>
                    <div style={{ fontWeight: 600, color: 'var(--success-text)', marginTop: 3 }}>
                      {formatDate(invoice.paidDate)}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div style={{ border: '1px solid var(--border-subtle)', borderRadius: 10, overflow: 'hidden' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th className="text-right">Qty</th>
                    <th className="text-right">Unit Price</th>
                    <th className="text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.lineItems.map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 500 }}>{item.description}</td>
                      <td className="text-right tabular-nums">{item.quantity}</td>
                      <td className="text-right tabular-nums">{formatCurrencyPrecise(item.unitPrice)}</td>
                      <td className="text-right tabular-nums" style={{ fontWeight: 600 }}>
                        {formatCurrencyPrecise(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="invoice-totals">
              <div className="invoice-total-row">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCurrencyPrecise(invoice.subtotal)}</span>
              </div>
              <div className="invoice-total-row">
                <span>Tax ({(invoice.taxRate * 100).toFixed(1)}%)</span>
                <span className="tabular-nums">{formatCurrencyPrecise(invoice.taxAmount)}</span>
              </div>
              <div className="invoice-total-row grand">
                <span>Total {invoice.status === 'Paid' ? 'Paid' : 'Due'}</span>
                <span className="tabular-nums">{formatCurrencyPrecise(invoice.totalAmount)}</span>
              </div>
            </div>

            {invoice.notes && (
              <div
                style={{
                  marginTop: 28,
                  paddingTop: 16,
                  borderTop: '1px solid var(--border-subtle)',
                  fontSize: 12.5,
                  color: 'var(--text-secondary)',
                }}
              >
                <strong style={{ color: 'var(--text-primary)' }}>Notes &amp; Terms: </strong>
                {invoice.notes}
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer no-print">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          {viewMode === 'client' && invoice.status !== 'Paid' && !invoice.isApprovedByClient && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onApprove(invoice)}
            >
              <CheckCircle2 size={15} /> Approve Invoice
            </button>
          )}
          {viewMode === 'admin' && invoice.status !== 'Paid' && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onMarkPaid(invoice)}
            >
              <CheckCircle2 size={15} /> Mark as Paid
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
