import React, { useMemo, useState } from 'react';
import {
  Clock,
  FolderKanban,
  LayoutGrid,
  List,
  Plus,
  Search,
} from 'lucide-react';
import { CreateProjectModal } from '../components/CreateProjectModal';
import { StatusBadge } from '../components/StatusBadge';
import type { Client, ProjectDetail, ProjectListItem, ProjectStatus, ViewMode } from '../types';
import { formatCurrency, formatDate, getInitials } from '../utils/format';

interface ProjectsPageProps {
  projects: ProjectListItem[];
  clients: Client[];
  loading: boolean;
  viewMode: ViewMode;
  onOpenProject: (projectId: number) => void;
  onProjectCreated: (project: ProjectDetail) => void;
  onNotify: (message: string, isError?: boolean) => void;
}

type StatusFilter = 'All' | ProjectStatus;

const FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'All', label: 'All' },
  { value: 'InProgress', label: 'In Progress' },
  { value: 'InReview', label: 'In Review' },
  { value: 'Completed', label: 'Completed' },
];

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  projects,
  clients,
  loading,
  viewMode,
  onOpenProject,
  onProjectCreated,
  onNotify,
}) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [search, setSearch] = useState('');
  const [layout, setLayout] = useState<'table' | 'cards'>('table');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const counts = useMemo(
    () => ({
      All: projects.length,
      InProgress: projects.filter((p) => p.status === 'InProgress').length,
      InReview: projects.filter((p) => p.status === 'InReview').length,
      Completed: projects.filter((p) => p.status === 'Completed').length,
    }),
    [projects]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.assignedOwner.toLowerCase().includes(q)
      );
    });
  }, [projects, statusFilter, search]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Projects &amp; Milestones</h1>
          <p className="page-description">
            {viewMode === 'admin'
              ? 'Manage delivery timelines, review milestone completion, and track client sign-offs.'
              : 'Inspect your active engagements, review deliverables, and approve completed milestones.'}
          </p>
        </div>

        {viewMode === 'admin' && (
          <button
            id="btn-new-project"
            type="button"
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={16} /> New Project
          </button>
        )}
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="filter-pills" role="tablist" aria-label="Filter projects by status">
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
                id="projects-search"
                type="search"
                className="search-input"
                placeholder="Search projects, clients, owners..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="segmented-control" aria-label="Toggle layout view">
              <button
                type="button"
                className={`segmented-btn ${layout === 'table' ? 'active' : ''}`}
                onClick={() => setLayout('table')}
                title="Table view"
              >
                <List size={14} />
              </button>
              <button
                type="button"
                className={`segmented-btn ${layout === 'cards' ? 'active' : ''}`}
                onClick={() => setLayout('cards')}
                title="Card view"
              >
                <LayoutGrid size={14} />
              </button>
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
            <FolderKanban size={28} strokeWidth={1.5} />
            <div className="state-title">No matching projects</div>
            <div>Try clearing your search query or selecting a different status filter.</div>
          </div>
        ) : layout === 'table' ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project</th>
                  {viewMode === 'admin' && <th>Client</th>}
                  <th>Assigned Owner</th>
                  <th>Milestones</th>
                  <th>Status</th>
                  <th className="text-right">Budget</th>
                  <th className="text-right">Due Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((project) => (
                  <tr
                    key={project.id}
                    className="clickable-row"
                    onClick={() => onOpenProject(project.id)}
                  >
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="code-chip">{project.code}</span>
                        <span className="cell-primary">{project.name}</span>
                      </div>
                      {project.pendingApprovals > 0 && (
                        <div className="cell-secondary" style={{ color: 'var(--warning-text)', fontWeight: 500, marginTop: 4 }}>
                          {project.pendingApprovals} deliverable awaiting approval
                        </div>
                      )}
                    </td>
                    {viewMode === 'admin' && <td>{project.clientName}</td>}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="avatar avatar-sm">{getInitials(project.assignedOwner)}</span>
                        <div>
                          <div style={{ fontWeight: 500, lineHeight: 1.25 }}>{project.assignedOwner}</div>
                          <div className="cell-secondary">{project.ownerRole}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="progress-wrap">
                        <div className="progress-meta tabular-nums">
                          <span>
                            {project.completedMilestones}/{project.totalMilestones} done
                          </span>
                          <strong>{project.progressPercent}%</strong>
                        </div>
                        <div className="progress-track">
                          <div
                            className={`progress-fill ${project.progressPercent === 100 ? 'complete' : ''}`}
                            style={{ width: `${project.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td>
                      <StatusBadge value={project.status} />
                    </td>
                    <td className="text-right tabular-nums" style={{ fontWeight: 500 }}>
                      {formatCurrency(project.budget)}
                    </td>
                    <td className="text-right tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                      {formatDate(project.dueDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="cards-grid">
            {filtered.map((project) => (
              <article
                key={project.id}
                className="project-card"
                onClick={() => onOpenProject(project.id)}
              >
                <div className="project-card-top">
                  <span className="code-chip">{project.code}</span>
                  <StatusBadge value={project.status} />
                </div>

                <div>
                  <h3 className="project-card-title">{project.name}</h3>
                  <div style={{ fontSize: 12.5, color: 'var(--accent)', fontWeight: 500, marginTop: 2 }}>
                    {project.clientName}
                  </div>
                  <p className="project-card-desc">{project.description}</p>
                </div>

                <div className="progress-wrap">
                  <div className="progress-meta tabular-nums">
                    <span>
                      {project.completedMilestones} of {project.totalMilestones} milestones
                    </span>
                    <strong>{project.progressPercent}%</strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${project.progressPercent === 100 ? 'complete' : ''}`}
                      style={{ width: `${project.progressPercent}%` }}
                    />
                  </div>
                </div>

                <div className="project-card-footer">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span className="avatar avatar-sm">{getInitials(project.assignedOwner)}</span>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                      {project.assignedOwner}
                    </span>
                  </div>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} /> {formatDate(project.dueDate)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateProjectModal
          clients={clients}
          onClose={() => setShowCreateModal(false)}
          onCreated={(created) => {
            onProjectCreated(created);
            onOpenProject(created.id);
          }}
          onNotify={onNotify}
        />
      )}
    </div>
  );
};
