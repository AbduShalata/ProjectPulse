import React, { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../api/client';
import type { Client, ProjectDetail } from '../types';

interface CreateProjectModalProps {
  clients: Client[];
  onClose: () => void;
  onCreated: (project: ProjectDetail) => void;
  onNotify: (message: string, isError?: boolean) => void;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  clients,
  onClose,
  onCreated,
  onNotify,
}) => {
  const [name, setName] = useState('');
  const [clientId, setClientId] = useState<number>(clients[0]?.id ?? 1);
  const [assignedOwner, setAssignedOwner] = useState('Elena Vance');
  const [ownerRole, setOwnerRole] = useState('Delivery Lead');
  const [budget, setBudget] = useState('45000');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 45);
    return d.toISOString().slice(0, 10);
  });
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      const created = await api.createProject({
        name: name.trim(),
        description: description.trim() || 'Client engagement managed via ProjectPulse.',
        clientId,
        assignedOwner: assignedOwner.trim(),
        ownerRole: ownerRole.trim(),
        budget: Number(budget) || 0,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      });
      onCreated(created);
      onNotify(`Project ${created.code} created with starter milestones.`);
      onClose();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to create project', true);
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
      <div className="modal" role="dialog" aria-modal="true" aria-label="Create new project">
        <div className="modal-header">
          <div>
            <h2 style={{ margin: 0, fontSize: 16.5, fontWeight: 600 }}>New Client Project</h2>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
              Automatically initializes a three-stage milestone roadmap.
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-grid">
              <div className="form-field full">
                <label className="form-label" htmlFor="proj-name">Project Name</label>
                <input
                  id="proj-name"
                  className="form-input"
                  placeholder="e.g., Partner API Portal Migration"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="proj-client">Client Organization</label>
                <select
                  id="proj-client"
                  className="form-select"
                  value={clientId}
                  onChange={(e) => setClientId(Number(e.target.value))}
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="proj-budget">Budget (USD)</label>
                <input
                  id="proj-budget"
                  type="number"
                  min="0"
                  step="500"
                  className="form-input"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="proj-owner">Assigned Owner</label>
                <input
                  id="proj-owner"
                  className="form-input"
                  value={assignedOwner}
                  onChange={(e) => setAssignedOwner(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="proj-due">Target Delivery Date</label>
                <input
                  id="proj-due"
                  type="date"
                  className="form-input"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="proj-role">Owner Role</label>
                <input
                  id="proj-role"
                  className="form-input"
                  value={ownerRole}
                  onChange={(e) => setOwnerRole(e.target.value)}
                />
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="proj-desc">Scope Summary</label>
                <textarea
                  id="proj-desc"
                  className="form-textarea"
                  placeholder="Outline key objectives, deliverables, and client expectations..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
