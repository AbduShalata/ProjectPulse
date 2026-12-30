import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileText,
  Plus,
  Search,
} from 'lucide-react';
import { api } from '../api/client';
import { CreateInvoiceModal } from '../components/CreateInvoiceModal';
import { InvoicePreviewModal } from '../components/InvoicePreviewModal';
import { StatusBadge } from '../components/StatusBadge';
import type { Client, Invoice, InvoiceStatus, ProjectListItem, ViewMode } from '../types';
import { formatCurrencyPrecise, formatDate } from '../utils/format';

interface InvoicesPageProps {
  invoices: Invoice[];
  clients: Client[];
  projects: ProjectListItem[];
  loading: boolean;
  viewMode: ViewMode;
  actorName: string;
  onRefreshAll: () => Promise<void>;
  onNotify: (message: string, isError?: boolean) => void;
}

type FilterValue = 'All' | InvoiceStatus;

const FILTERS: Array<{ value: FilterValue; label: string }> = [
  { value: 'All', label: 'All' },
  { value: 'Paid', label: 'Paid' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Overdue', label: 'Overdue' },
];

export const InvoicesPage: React.FC<InvoicesPageProps> = ({
  invoices,
  clients,
  projects,
  loading,
  viewMode,
  actorName,
  onRefreshAll,
  onNotify,
}) => {
  const [statusFilter, setStatusFilter] = useState<FilterValue>('All');
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const summary = useMemo(() => {
    const paid = invoices.filter((i) => i.status === 'Paid');
    const pending = invoices.filter((i) => i.status === 'Pending');
    const overdue = invoices.filter((i) => i.status === 'Overdue');
    return {
      paidTotal: paid.reduce((s, i) => s + i.totalAmount, 0),
      paidCount: paid.length,
      pendingTotal: pending.reduce((s, i) => s + i.totalAmount, 0),
      pendingCount: pending.length,
      overdueTotal: overdue.reduce((s, i) => s + i.totalAmount, 0),
      overdueCount: overdue.length,
    };
  }, [invoices]);

  const counts = {
    All: invoices.length,
    Paid: summary.paidCount,
    Pending: summary.pendingCount,
    Overdue: summary.overdueCount,
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== 'All' && inv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.clientName.toLowerCase().includes(q) ||
        (inv.projectName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [invoices, statusFilter, search]);

  const handleMarkPaid = async (invoice: Invoice) => {
    setBusyId(invoice.id);
    try {
      const updated = await api.markInvoicePaid(invoice.id, actorName);
      if (previewInvoice?.id === invoice.id) setPreviewInvoice(updated);
      await onRefreshAll();
      onNotify(`Invoice ${invoice.invoiceNumber} marked as Paid.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to mark invoice as paid', true);
    } finally {
      setBusyId(null);
    }
  };

  const handleApprove = async (invoice: Invoice) => {
    setBusyId(invoice.id);
    try {
      const updated = await api.approveInvoice(invoice.id, actorName);
      if (previewInvoice?.id === invoice.id) setPreviewInvoice(updated);
      await onRefreshAll();
      onNotify(`Invoice ${invoice.invoiceNumber} approved for payment.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to approve invoice', true);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Client Invoices &amp; Approvals</h1>
          <p className="page-description">
            {viewMode === 'admin'
              ? 'Issue milestone statements, settle incoming payments, and generate printable client invoices.'
              : 'Review billing statements, approve invoices for settlement, and print clean PDF copies.'}
          </p>
        </div>

        {viewMode === 'admin' && (
          <button
            id="btn-new-invoice"
            type="button"
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={16} /> New Invoice
          </button>
        )}
      </div>

      {/* Financial Summary Strip */}
      <section className="summary-strip" aria-label="Invoice totals">
        <div className="summary-tile">
          <div className="summary-tile-label">Paid &amp; Settled</div>
          <div className="summary-tile-value tabular-nums" style={{ color: 'var(--success-text)' }}>
            {formatCurrencyPrecise(summary.paidTotal)}
          </div>
          <div className="summary-tile-sub">
            {summary.paidCount} settled statement{summary.paidCount === 1 ? '' : 's'}
          </div>
        </div>
        <div className="summary-tile">
          <div className="summary-tile-label">Pending Payment</div>
          <div className="summary-tile-value tabular-nums" style={{ color: 'var(--warning-text)' }}>
            {formatCurrencyPrecise(summary.pendingTotal)}
          </div>
          <div className="summary-tile-sub">
            {summary.pendingCount} open statement{summary.pendingCount === 1 ? '' : 's'}
          </div>
        </div>
        <div className="summary-tile">
          <div className="summary-tile-label">Overdue Balance</div>
          <div className="summary-tile-value tabular-nums" style={{ color: summary.overdueCount > 0 ? 'var(--danger-text)' : 'var(--text-primary)' }}>
            {formatCurrencyPrecise(summary.overdueTotal)}
          </div>
          <div className="summary-tile-sub">
            {summary.overdueCount > 0
              ? `${summary.overdueCount} statement${summary.overdueCount > 1 ? 's' : ''} past due`
              : 'All accounts current'}
          </div>
        </div>
      </section>

      <div className="card">
        <div className="toolbar">
          <div className="filter-pills" role="tablist" aria-label="Filter invoices by status">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                role="tab"
                aria-selected={statusFilter === f.value}
                className={`filter-pill ${statusFilter === f.value ? 'active' : ''}`}
                onClick={() => setStatusFilter(f.value)}
              >
                {f.label}
                <span className="filter-pill-count">{counts[f.value]}</span>
              </button>
            ))}
          </div>

          <div className="toolbar-right">
            <div className="search-box">
              <Search size={15} />
              <input
                id="invoices-search"
                type="search"
                className="search-input"
                placeholder="Search invoice #, client, project..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="card-body">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="skeleton" style={{ height: 48, marginBottom: 10 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="state-box">
            <FileText size={28} strokeWidth={1.5} />
            <div className="state-title">No invoices found</div>
            <div>Adjust your filter pills or search terms to see statements.</div>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  {viewMode === 'admin' && <th>Client</th>}
                  <th>Issued / Due</th>
                  <th>Approval</th>
                  <th>Status</th>
                  <th className="text-right">Amount</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((invoice) => (
                  <tr key={invoice.id}>
                    <td>
                      <div className="cell-primary tabular-nums">{invoice.invoiceNumber}</div>
                      <div className="cell-secondary">
                        {invoice.projectName ?? 'Advisory & Operations'}
                      </div>
                    </td>
                    {viewMode === 'admin' && (
                      <td>
                        <div style={{ fontWeight: 500 }}>{invoice.clientName}</div>
                        <div className="cell-secondary">{invoice.clientContactName}</div>
                      </td>
                    )}
                    <td className="tabular-nums">
                      <div>{formatDate(invoice.issueDate)}</div>
                      <div className="cell-secondary">Due {formatDate(invoice.dueDate)}</div>
                    </td>
                    <td>
                      {invoice.isApprovedByClient ? (
                        <span style={{ fontSize: 12.5, color: 'var(--success-text)', fontWeight: 500 }}>
                          Approved
                        </span>
                      ) : (
                        <span style={{ fontSize: 12.5, color: 'var(--warning-text)', fontWeight: 500 }}>
                          Awaiting sign-off
                        </span>
                      )}
                    </td>
                    <td>
                      <StatusBadge value={invoice.status} />
                    </td>
                    <td className="text-right tabular-nums" style={{ fontWeight: 600 }}>
                      {formatCurrencyPrecise(invoice.totalAmount)}
                    </td>
                    <td className="text-right">
                      <div style={{ display: 'inline-flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setPreviewInvoice(invoice)}
                        >
                          <Eye size={13} /> Preview
                        </button>

                        {viewMode === 'admin' && invoice.status !== 'Paid' && (
                          <button
                            type="button"
                            className="btn btn-success-soft btn-sm"
                            disabled={busyId === invoice.id}
                            onClick={() => handleMarkPaid(invoice)}
                          >
                            <CheckCircle2 size={13} /> Mark Paid
                          </button>
                        )}

                        {viewMode === 'client' &&
                          invoice.status !== 'Paid' &&
                          !invoice.isApprovedByClient && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={busyId === invoice.id}
                              onClick={() => handleApprove(invoice)}
                            >
                              <CheckCircle2 size={13} /> Approve
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateInvoiceModal
          clients={clients}
          projects={projects}
          onClose={() => setShowCreateModal(false)}
          onCreated={async () => {
            await onRefreshAll();
          }}
          onNotify={onNotify}
        />
      )}

      <InvoicePreviewModal
        invoice={previewInvoice}
        viewMode={viewMode}
        onClose={() => setPreviewInvoice(null)}
        onMarkPaid={handleMarkPaid}
        onApprove={handleApprove}
      />
    </div>
  );
};
