import React, { useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  DollarSign,
  Plus,
  Send,
  User,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import type { Milestone, ProjectDetail, ProjectStatus, ViewMode } from '../types';
import { formatCurrency, formatDate } from '../utils/format';
import { StatusBadge } from './StatusBadge';

interface ProjectDetailDrawerProps {
  project: ProjectDetail | null;
  loading: boolean;
  viewMode: ViewMode;
  actorName: string;
  onClose: () => void;
  onProjectUpdated: (updated: ProjectDetail) => void;
  onNotify: (message: string, isError?: boolean) => void;
}

const STATUS_OPTIONS: Array<{ value: ProjectStatus; label: string }> = [
  { value: 'InProgress', label: 'In Progress' },
  { value: 'InReview', label: 'In Review' },
  { value: 'Completed', label: 'Completed' },
];

export const ProjectDetailDrawer: React.FC<ProjectDetailDrawerProps> = ({
  project,
  loading,
  viewMode,
  actorName,
  onClose,
  onProjectUpdated,
  onNotify,
}) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [newRequiresApproval, setNewRequiresApproval] = useState(true);

  if (!project && !loading) return null;

  const handleStatusChange = async (status: ProjectStatus) => {
    if (!project || project.status === status) return;
    setBusyId('status');
    try {
      const updated = await api.updateProjectStatus(project.id, status, actorName);
      onProjectUpdated(updated);
      onNotify(`Project status updated to ${STATUS_OPTIONS.find((o) => o.value === status)?.label}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update status', true);
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleMilestone = async (milestone: Milestone) => {
    if (!project) return;
    setBusyId(`ms-${milestone.id}`);
    try {
      const updated = await api.updateMilestone(project.id, milestone.id, {
        isCompleted: !milestone.isCompleted,
        actor: actorName,
      });
      onProjectUpdated(updated);
      onNotify(
        !milestone.isCompleted
          ? `Milestone "${milestone.title}" marked complete.`
          : `Milestone "${milestone.title}" reopened.`
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update milestone', true);
    } finally {
      setBusyId(null);
    }
  };

  const handleApproveMilestone = async (milestone: Milestone) => {
    if (!project) return;
    setBusyId(`approve-${milestone.id}`);
    try {
      const updated = await api.updateMilestone(project.id, milestone.id, {
        approve: true,
        actor: actorName,
      });
      onProjectUpdated(updated);
      onNotify(`Approved milestone "${milestone.title}".`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to approve milestone', true);
    } finally {
      setBusyId(null);
    }
  };

  const handleRequestApproval = async (milestone: Milestone) => {
    if (!project) return;
    setBusyId(`req-${milestone.id}`);
    try {
      const updated = await api.updateMilestone(project.id, milestone.id, {
        status: 'AwaitingApproval',
        actor: actorName,
      });
      onProjectUpdated(updated);
      onNotify(`Submitted "${milestone.title}" for client approval.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to request approval', true);
    } finally {
      setBusyId(null);
    }
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !newTitle.trim()) return;
    setBusyId('add-ms');
    try {
      const updated = await api.addMilestone(project.id, {
        title: newTitle.trim(),
        description: newDesc.trim(),
        dueDate: newDueDate ? new Date(newDueDate).toISOString() : undefined,
        requiresApproval: newRequiresApproval,
      });
      onProjectUpdated(updated);
      setNewTitle('');
      setNewDesc('');
      setNewDueDate('');
      setShowAddMilestone(false);
      onNotify('Milestone added to project roadmap.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to add milestone', true);
    } finally {
      setBusyId(null);
    }
  };

  const completedCount = project ? project.milestones.filter((m) => m.isCompleted).length : 0;

  return (
    <div
      className="overlay-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer" role="dialog" aria-modal="true" aria-label="Project details">
        {loading || !project ? (
          <div className="drawer-body">
            <div className="skeleton" style={{ height: 26, width: '60%', marginBottom: 14 }} />
            <div className="skeleton" style={{ height: 16, width: '90%', marginBottom: 24 }} />
            <div className="skeleton" style={{ height: 96, width: '100%', marginBottom: 20 }} />
            <div className="skeleton" style={{ height: 84, width: '100%', marginBottom: 12 }} />
            <div className="skeleton" style={{ height: 84, width: '100%' }} />
          </div>
        ) : (
          <>
            <div className="drawer-header">
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span className="code-chip">{project.code}</span>
                  <StatusBadge value={project.status} />
                </div>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, letterSpacing: '-0.02em' }}>
                  {project.name}
                </h2>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 3 }}>
                  {project.clientName} · Contact: {project.clientContactName}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={onClose}
                aria-label="Close drawer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="drawer-body">
              <p style={{ margin: '0 0 18px', fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                {project.description}
              </p>

              {viewMode === 'admin' && (
                <div style={{ marginBottom: 20 }}>
                  <div className="form-label" style={{ marginBottom: 7 }}>
                    Project Status
                  </div>
                  <div className="segmented-control" style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }}>
                    {STATUS_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={busyId === 'status'}
                        className={`segmented-btn ${project.status === opt.value ? 'active' : ''}`}
                        onClick={() => handleStatusChange(opt.value)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="drawer-meta-grid">
                <div>
                  <div className="meta-item-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <User size={12} /> Assigned Owner
                  </div>
                  <div className="meta-item-value">{project.assignedOwner}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{project.ownerRole}</div>
                </div>
                <div>
                  <div className="meta-item-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <DollarSign size={12} /> Engagement Budget
                  </div>
                  <div className="meta-item-value tabular-nums">{formatCurrency(project.budget)}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Fixed milestone scope</div>
                </div>
                <div>
                  <div className="meta-item-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Calendar size={12} /> Start Date
                  </div>
                  <div className="meta-item-value">{formatDate(project.startDate)}</div>
                </div>
                <div>
                  <div className="meta-item-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Clock size={12} /> Target Delivery
                  </div>
                  <div className="meta-item-value">{formatDate(project.dueDate)}</div>
                </div>
              </div>

              {/* Overall progress */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>Delivery Progress</span>
                  <span className="tabular-nums" style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)' }}>
                    {project.progressPercent}% ({completedCount}/{project.milestones.length} milestones)
                  </span>
                </div>
                <div className="progress-track" style={{ height: 8 }}>
                  <div
                    className={`progress-fill ${project.progressPercent === 100 ? 'complete' : ''}`}
                    style={{ width: `${project.progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Milestones Section */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 600 }}>Milestones &amp; Sign-Offs</h3>
                {viewMode === 'admin' && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setShowAddMilestone((v) => !v)}
                  >
                    <Plus size={14} /> Add Milestone
                  </button>
                )}
              </div>

              {showAddMilestone && viewMode === 'admin' && (
                <form
                  onSubmit={handleAddMilestone}
                  style={{
                    background: '#f8fafc',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 10,
                    padding: 14,
                    marginBottom: 14,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <input
                    className="form-input"
                    placeholder="Milestone title (e.g., Performance QA Sign-Off)"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                  />
                  <input
                    className="form-input"
                    placeholder="Short deliverable summary"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                  />
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                    <input
                      type="date"
                      className="form-input"
                      style={{ width: 170 }}
                      value={newDueDate}
                      onChange={(e) => setNewDueDate(e.target.value)}
                    />
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      <input
                        type="checkbox"
                        checked={newRequiresApproval}
                        onChange={(e) => setNewRequiresApproval(e.target.checked)}
                      />
                      Requires client sign-off
                    </label>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setShowAddMilestone(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm"
                      disabled={busyId === 'add-ms'}
                    >
                      Save Milestone
                    </button>
                  </div>
                </form>
              )}

              <div className="milestone-list">
                {project.milestones.map((ms) => {
                  const awaiting = ms.status === 'AwaitingApproval';
                  return (
                    <div key={ms.id} className={`milestone-item ${awaiting ? 'awaiting' : ''}`}>
                      <div className="milestone-top">
                        <div className="milestone-left">
                          {viewMode === 'admin' ? (
                            <button
                              type="button"
                              className={`milestone-check ${ms.isCompleted ? 'checked' : ''}`}
                              disabled={busyId === `ms-${ms.id}`}
                              onClick={() => handleToggleMilestone(ms)}
                              aria-label={ms.isCompleted ? 'Mark incomplete' : 'Mark complete'}
                              title={ms.isCompleted ? 'Reopen milestone' : 'Mark milestone complete'}
                            >
                              {ms.isCompleted && <Check size={13} strokeWidth={3} />}
                            </button>
                          ) : (
                            <span
                              className={`milestone-check ${ms.isCompleted ? 'checked' : ''}`}
                              aria-hidden="true"
                            >
                              {ms.isCompleted && <Check size={13} strokeWidth={3} />}
                            </span>
                          )}
                          <div>
                            <div className={`milestone-title ${ms.isCompleted ? 'completed' : ''}`}>
                              {ms.title}
                            </div>
                            {ms.description && <p className="milestone-desc">{ms.description}</p>}
                          </div>
                        </div>
                        <StatusBadge value={ms.status} />
                      </div>

                      <div className="milestone-bottom">
                        <div>
                          Due {formatDate(ms.dueDate)}
                          {ms.approvedBy && ms.approvedAt && (
                            <span style={{ marginLeft: 10, color: 'var(--success-text)' }}>
                              · Approved by {ms.approvedBy}
                            </span>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {awaiting && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={busyId === `approve-${ms.id}`}
                              onClick={() => handleApproveMilestone(ms)}
                            >
                              <CheckCircle2 size={13} />
                              Approve Deliverable
                            </button>
                          )}
                          {viewMode === 'admin' && !ms.isCompleted && !awaiting && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={busyId === `req-${ms.id}`}
                              onClick={() => handleRequestApproval(ms)}
                            >
                              <Send size={12} />
                              Request Approval
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
