import React, { useMemo, useState } from 'react';
import { LifeBuoy, Plus, Search, X } from 'lucide-react';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import type {
  Client,
  ProjectListItem,
  SupportTicket,
  TicketPriority,
  TicketStatus,
  ViewMode,
} from '../types';
import { formatDate, formatRelativeTime } from '../utils/format';

interface TicketsPageProps {
  tickets: SupportTicket[];
  clients: Client[];
  projects: ProjectListItem[];
  loading: boolean;
  viewMode: ViewMode;
  selectedClientId: number | null;
  actorName: string;
  onRefreshAll: () => Promise<void>;
  onNotify: (message: string, isError?: boolean) => void;
}

type StatusFilter = 'All' | TicketStatus;
type PriorityFilter = 'All' | TicketPriority;

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'All', label: 'All' },
  { value: 'Open', label: 'Open' },
  { value: 'InProgress', label: 'In Progress' },
  { value: 'Resolved', label: 'Resolved' },
];

export const TicketsPage: React.FC<TicketsPageProps> = ({
  tickets,
  clients,
  projects,
  loading,
  viewMode,
  selectedClientId,
  actorName,
  onRefreshAll,
  onNotify,
}) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [resolutionDraft, setResolutionDraft] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Create form state
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Technical');
  const [priority, setPriority] = useState<TicketPriority>('Medium');
  const [clientId, setClientId] = useState<number>(selectedClientId ?? clients[0]?.id ?? 1);
  const [projectId, setProjectId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const counts = useMemo(
    () => ({
      All: tickets.length,
      Open: tickets.filter((t) => t.status === 'Open').length,
      InProgress: tickets.filter((t) => t.status === 'InProgress').length,
      Resolved: tickets.filter((t) => t.status === 'Resolved').length,
    }),
    [tickets]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
      if (!q) return true;
      return (
        t.ticketNumber.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.clientName.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [tickets, statusFilter, priorityFilter, search]);

  const openTicketDrawer = (ticket: SupportTicket) => {
    setActiveTicket(ticket);
    setResolutionDraft(ticket.resolutionNote ?? '');
  };

  const handleQuickStatusChange = async (ticket: SupportTicket, newStatus: TicketStatus) => {
    setBusyId(ticket.id);
    try {
      const updated = await api.updateTicket(ticket.id, {
        status: newStatus,
        actor: actorName,
      });
      if (activeTicket?.id === ticket.id) setActiveTicket(updated);
      await onRefreshAll();
      onNotify(`Ticket ${ticket.ticketNumber} moved to ${newStatus === 'InProgress' ? 'In Progress' : newStatus}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update ticket', true);
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateDrawerDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket) return;
    setBusyId(activeTicket.id);
    try {
      const updated = await api.updateTicket(activeTicket.id, {
        status: activeTicket.status,
        priority: activeTicket.priority,
        resolutionNote: resolutionDraft,
        actor: actorName,
      });
      setActiveTicket(updated);
      await onRefreshAll();
      onNotify(`Saved updates for ${updated.ticketNumber}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save ticket updates', true);
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    const effectiveClientId = viewMode === 'client' && selectedClientId ? selectedClientId : clientId;

    setSubmitting(true);
    try {
      const created = await api.createTicket({
        subject: subject.trim(),
        description: description.trim(),
        category,
        clientId: effectiveClientId,
        projectId: projectId ? Number(projectId) : null,
        priority,
        requesterName: actorName,
      });
      await onRefreshAll();
      onNotify(`Support request ${created.ticketNumber} submitted.`);
      setSubject('');
      setDescription('');
      setProjectId('');
      setPriority('Medium');
      setShowCreateModal(false);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to create ticket', true);
    } finally {
      setSubmitting(false);
    }
  };

  const effectiveModalClientId =
    viewMode === 'client' && selectedClientId ? selectedClientId : clientId;
  const modalProjects = projects.filter((p) => p.clientId === effectiveModalClientId);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Support &amp; Requests Tracker</h1>
          <p className="page-description">
            {viewMode === 'admin'
              ? 'Triage client requests, prioritize urgent operational issues, and update resolution status.'
              : 'Submit new technical or billing requests and monitor live resolution progress.'}
          </p>
        </div>

        <button
          id="btn-new-ticket"
          type="button"
          className="btn btn-primary"
          onClick={() => {
            if (viewMode === 'client' && selectedClientId) setClientId(selectedClientId);
            setShowCreateModal(true);
          }}
        >
          <Plus size={16} /> New Request
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="filter-pills" role="tablist" aria-label="Filter tickets by status">
            {STATUS_FILTERS.map((f) => (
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
            <select
              aria-label="Filter by priority"
              className="select-input"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as PriorityFilter)}
            >
              <option value="All">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            <div className="search-box">
              <Search size={15} />
              <input
                id="tickets-search"
                type="search"
                className="search-input"
                placeholder="Search tickets, subjects, clients..."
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
            <LifeBuoy size={28} strokeWidth={1.5} />
            <div className="state-title">No support requests found</div>
            <div>Everything is clear under the current filter criteria.</div>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ticket</th>
                  {viewMode === 'admin' && <th>Client</th>}
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned To</th>
                  <th className="text-right">Updated</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="clickable-row"
                    onClick={() => openTicketDrawer(ticket)}
                  >
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="code-chip">{ticket.ticketNumber}</span>
                        <span className="cell-primary">{ticket.subject}</span>
                      </div>
                      {ticket.projectName && (
                        <div className="cell-secondary">{ticket.projectName}</div>
                      )}
                    </td>
                    {viewMode === 'admin' && (
                      <td>
                        <div style={{ fontWeight: 500 }}>{ticket.clientName}</div>
                        <div className="cell-secondary">{ticket.requesterName}</div>
                      </td>
                    )}
                    <td>
                      <span className="code-chip">{ticket.category}</span>
                    </td>
                    <td>
                      <StatusBadge value={ticket.priority} />
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <select
                        aria-label={`Status for ${ticket.ticketNumber}`}
                        className="select-input"
                        style={{ height: 30, fontSize: 12.5, padding: '0 8px' }}
                        value={ticket.status}
                        disabled={busyId === ticket.id}
                        onChange={(e) =>
                          handleQuickStatusChange(ticket, e.target.value as TicketStatus)
                        }
                      >
                        <option value="Open">Open</option>
                        <option value="InProgress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>
                    <td>{ticket.assignedTo}</td>
                    <td className="text-right" style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>
                      {formatRelativeTime(ticket.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ticket Detail Slide-over Drawer */}
      {activeTicket && (
        <div
          className="overlay-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveTicket(null);
          }}
        >
          <div className="drawer" role="dialog" aria-modal="true" aria-label="Support ticket details">
            <div className="drawer-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span className="code-chip">{activeTicket.ticketNumber}</span>
                  <StatusBadge value={activeTicket.priority} />
                  <StatusBadge value={activeTicket.status} />
                </div>
                <h2 style={{ margin: 0, fontSize: 17.5, fontWeight: 600 }}>
                  {activeTicket.subject}
                </h2>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 3 }}>
                  {activeTicket.clientName} · Requested by {activeTicket.requesterName} on{' '}
                  {formatDate(activeTicket.createdAt)}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setActiveTicket(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form className="drawer-body" onSubmit={handleUpdateDrawerDetails}>
              <div className="drawer-meta-grid">
                <div>
                  <div className="meta-item-label">Category</div>
                  <div className="meta-item-value">{activeTicket.category}</div>
                </div>
                <div>
                  <div className="meta-item-label">Assigned Lead</div>
                  <div className="meta-item-value">{activeTicket.assignedTo}</div>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <div className="meta-item-label">Related Project</div>
                  <div className="meta-item-value">
                    {activeTicket.projectName ?? 'General Account Support'}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <div className="form-label" style={{ marginBottom: 6 }}>
                  Request Details
                </div>
                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 10,
                    padding: '12px 14px',
                    fontSize: 13.5,
                    color: 'var(--text-secondary)',
                    lineHeight: 1.6,
                  }}
                >
                  {activeTicket.description}
                </div>
              </div>

              <div className="form-grid" style={{ marginBottom: 18 }}>
                <div className="form-field">
                  <label className="form-label" htmlFor="drawer-ticket-status">
                    Status
                  </label>
                  <select
                    id="drawer-ticket-status"
                    className="form-select"
                    value={activeTicket.status}
                    onChange={(e) =>
                      setActiveTicket({ ...activeTicket, status: e.target.value as TicketStatus })
                    }
                  >
                    <option value="Open">Open</option>
                    <option value="InProgress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="drawer-ticket-priority">
                    Priority
                  </label>
                  <select
                    id="drawer-ticket-priority"
                    className="form-select"
                    value={activeTicket.priority}
                    disabled={viewMode !== 'admin'}
                    onChange={(e) =>
                      setActiveTicket({
                        ...activeTicket,
                        priority: e.target.value as TicketPriority,
                      })
                    }
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="form-field" style={{ marginBottom: 20 }}>
                <label className="form-label" htmlFor="drawer-resolution-note">
                  Resolution / Internal Notes
                </label>
                <textarea
                  id="drawer-resolution-note"
                  className="form-textarea"
                  placeholder="Document troubleshooting steps, client response, or resolution summary..."
                  value={resolutionDraft}
                  onChange={(e) => setResolutionDraft(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setActiveTicket(null)}
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={busyId === activeTicket.id}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Ticket Modal */}
      {showCreateModal && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCreateModal(false);
          }}
        >
          <div className="modal" role="dialog" aria-modal="true" aria-label="New support request">
            <div className="modal-header">
              <div>
                <h2 style={{ margin: 0, fontSize: 16.5, fontWeight: 600 }}>New Support Request</h2>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                  Routes directly to the assigned delivery lead and logs to the activity stream.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setShowCreateModal(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateTicket}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-field full">
                    <label className="form-label" htmlFor="ticket-subject">
                      Subject
                    </label>
                    <input
                      id="ticket-subject"
                      className="form-input"
                      placeholder="Brief summary of the issue or request"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      required
                    />
                  </div>

                  {viewMode === 'admin' && (
                    <div className="form-field">
                      <label className="form-label" htmlFor="ticket-client">
                        Client
                      </label>
                      <select
                        id="ticket-client"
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
                  )}

                  <div className="form-field">
                    <label className="form-label" htmlFor="ticket-project">
                      Project (Optional)
                    </label>
                    <select
                      id="ticket-project"
                      className="form-select"
                      value={projectId}
                      onChange={(e) => setProjectId(e.target.value)}
                    >
                      <option value="">General Account Support</option>
                      {modalProjects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.code} — {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="ticket-category">
                      Category
                    </label>
                    <select
                      id="ticket-category"
                      className="form-select"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      <option value="Technical">Technical</option>
                      <option value="Access & Security">Access &amp; Security</option>
                      <option value="Billing">Billing</option>
                      <option value="Feature Request">Feature Request</option>
                      <option value="Scope Change">Scope Change</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="ticket-priority">
                      Priority
                    </label>
                    <select
                      id="ticket-priority"
                      className="form-select"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as TicketPriority)}
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>

                  <div className="form-field full">
                    <label className="form-label" htmlFor="ticket-desc">
                      Description
                    </label>
                    <textarea
                      id="ticket-desc"
                      className="form-textarea"
                      placeholder="Include relevant context, affected workflows, or desired timeline..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
