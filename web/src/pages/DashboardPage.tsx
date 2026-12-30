import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckSquare,
  DollarSign,
  FolderKanban,
  LifeBuoy,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatusBadge } from '../components/StatusBadge';
import type { DashboardSummary, NavSection, ViewMode } from '../types';
import { formatCurrency, formatDate, formatRelativeTime } from '../utils/format';

interface DashboardPageProps {
  summary: DashboardSummary | null;
  loading: boolean;
  viewMode: ViewMode;
  clientName?: string;
  onNavigate: (section: NavSection) => void;
  onOpenProject: (projectId: number) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  summary,
  loading,
  viewMode,
  clientName,
  onNavigate,
  onOpenProject,
}) => {
  const [chartMode, setChartMode] = useState<'revenue' | 'delivery'>('revenue');

  if (loading || !summary) {
    return (
      <div>
        <div className="kpi-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="kpi-card">
              <div className="skeleton" style={{ height: 14, width: '50%' }} />
              <div className="skeleton" style={{ height: 32, width: '65%', margin: '12px 0' }} />
              <div className="skeleton" style={{ height: 12, width: '75%' }} />
            </div>
          ))}
        </div>
        <div className="dashboard-grid">
          <div className="card card-body">
            <div className="skeleton" style={{ height: 320 }} />
          </div>
          <div className="card card-body">
            <div className="skeleton" style={{ height: 320 }} />
          </div>
        </div>
      </div>
    );
  }

  const revenuePositive = summary.revenueGrowthPercent >= 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-heading">
            {viewMode === 'admin'
              ? 'Operations Overview'
              : `Welcome back, ${clientName ?? 'Client Partner'}`}
          </h1>
          <p className="page-description">
            {viewMode === 'admin'
              ? 'Real-time visibility across active client deliveries, billing momentum, approvals, and support queues.'
              : 'Track active project milestones, review pending deliverables, and manage statements in one portal.'}
          </p>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <section className="kpi-grid" aria-label="Key performance indicators">
        <div
          id="kpi-active-projects"
          className="kpi-card clickable"
          onClick={() => onNavigate('projects')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('projects')}
        >
          <div className="kpi-top">
            <span className="kpi-label">Active Projects</span>
            <span className="kpi-icon">
              <FolderKanban size={17} strokeWidth={1.75} />
            </span>
          </div>
          <div className="kpi-value tabular-nums">{summary.activeProjectsCount}</div>
          <div className="kpi-meta">
            <span>{summary.inReviewProjectsCount} in review</span>
            <span>·</span>
            <span>{summary.completedProjectsCount} completed</span>
          </div>
        </div>

        <div
          id="kpi-revenue"
          className="kpi-card clickable"
          onClick={() => onNavigate('invoices')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('invoices')}
        >
          <div className="kpi-top">
            <span className="kpi-label">
              {viewMode === 'admin' ? 'Revenue This Month' : 'Settled (6 Months)'}
            </span>
            <span className="kpi-icon">
              <DollarSign size={17} strokeWidth={1.75} />
            </span>
          </div>
          <div className="kpi-value tabular-nums">
            {formatCurrency(
              viewMode === 'admin' ? summary.revenueThisMonth : summary.totalRevenueSixMonths
            )}
          </div>
          <div className="kpi-meta">
            {viewMode === 'admin' ? (
              <>
                <span className={revenuePositive ? 'kpi-delta-positive' : 'kpi-delta-danger'}>
                  {revenuePositive ? '+' : ''}
                  {summary.revenueGrowthPercent}%
                </span>
                <span>vs last month ({formatCurrency(summary.revenuePreviousMonth)})</span>
              </>
            ) : (
              <span>Outstanding balance: {formatCurrency(summary.outstandingBalance)}</span>
            )}
          </div>
        </div>

        <div
          id="kpi-pending-approvals"
          className="kpi-card clickable"
          onClick={() =>
            onNavigate(summary.pendingMilestoneApprovalsCount > 0 ? 'projects' : 'invoices')
          }
          role="button"
          tabIndex={0}
          onKeyDown={(e) =>
            e.key === 'Enter' &&
            onNavigate(summary.pendingMilestoneApprovalsCount > 0 ? 'projects' : 'invoices')
          }
        >
          <div className="kpi-top">
            <span className="kpi-label">Pending Approvals</span>
            <span className="kpi-icon">
              <CheckSquare size={17} strokeWidth={1.75} />
            </span>
          </div>
          <div className="kpi-value tabular-nums">{summary.pendingApprovalsCount}</div>
          <div className="kpi-meta">
            <span className={summary.pendingApprovalsCount > 0 ? 'kpi-delta-warning' : ''}>
              {summary.pendingMilestoneApprovalsCount} milestone
              {summary.pendingMilestoneApprovalsCount === 1 ? '' : 's'}
            </span>
            <span>·</span>
            <span>
              {summary.pendingInvoiceApprovalsCount} invoice
              {summary.pendingInvoiceApprovalsCount === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        <div
          id="kpi-open-tickets"
          className="kpi-card clickable"
          onClick={() => onNavigate('support')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('support')}
        >
          <div className="kpi-top">
            <span className="kpi-label">Open Support Tickets</span>
            <span className="kpi-icon">
              <LifeBuoy size={17} strokeWidth={1.75} />
            </span>
          </div>
          <div className="kpi-value tabular-nums">{summary.openTicketsCount}</div>
          <div className="kpi-meta">
            {summary.highPriorityTicketsCount > 0 ? (
              <span className="kpi-delta-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <AlertCircle size={12} /> {summary.highPriorityTicketsCount} high priority
              </span>
            ) : (
              <span>No high-priority blockers</span>
            )}
          </div>
        </div>
      </section>

      {/* Main Analytics + Activity Feed */}
      <section className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                {chartMode === 'revenue' ? 'Monthly Revenue Trend' : 'Milestone Delivery Velocity'}
              </h2>
              <p className="card-subtitle">
                {chartMode === 'revenue'
                  ? `6-month collected revenue (${formatCurrency(summary.totalRevenueSixMonths)} total) vs invoiced volume`
                  : 'Completed project milestones across the trailing 6 months'}
              </p>
            </div>
            <div className="segmented-control">
              <button
                type="button"
                className={`segmented-btn ${chartMode === 'revenue' ? 'active' : ''}`}
                onClick={() => setChartMode('revenue')}
              >
                Revenue
              </button>
              <button
                type="button"
                className={`segmented-btn ${chartMode === 'delivery' ? 'active' : ''}`}
                onClick={() => setChartMode('delivery')}
              >
                Milestones
              </button>
            </div>
          </div>

          <div className="card-body">
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                {chartMode === 'revenue' ? (
                  <AreaChart
                    data={summary.monthlyTrends}
                    margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="indigoRevenueFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.22} />
                        <stop offset="100%" stopColor="#4F46E5" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis
                      dataKey="monthLabel"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 12 }}
                      dy={8}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 12 }}
                      tickFormatter={(v: number) => (v >= 1000 ? `$${v / 1000}k` : `$${v}`)}
                      width={52}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        border: 'none',
                        borderRadius: 10,
                        color: '#F8FAFC',
                        fontSize: 12.5,
                        boxShadow: '0 10px 25px rgba(15, 23, 42, 0.22)',
                      }}
                      itemStyle={{ color: '#E2E8F0' }}
                      labelStyle={{ color: '#94A3B8', marginBottom: 4, fontWeight: 600 }}
                      formatter={(value: unknown, name: unknown) => [
                        formatCurrency(Number(value) || 0),
                        name === 'revenuePaid' ? 'Collected Revenue' : 'Total Invoiced',
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="invoicedTotal"
                      stroke="#94A3B8"
                      strokeWidth={1.75}
                      strokeDasharray="4 4"
                      fill="transparent"
                      activeDot={{ r: 4, fill: '#94A3B8' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenuePaid"
                      stroke="#4F46E5"
                      strokeWidth={2.4}
                      fill="url(#indigoRevenueFill)"
                      activeDot={{ r: 5, fill: '#4F46E5', stroke: '#ffffff', strokeWidth: 2 }}
                    />
                  </AreaChart>
                ) : (
                  <BarChart
                    data={summary.monthlyTrends}
                    margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis
                      dataKey="monthLabel"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 12 }}
                      dy={8}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 12 }}
                      width={36}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(79, 70, 229, 0.06)' }}
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        border: 'none',
                        borderRadius: 10,
                        color: '#F8FAFC',
                        fontSize: 12.5,
                      }}
                      itemStyle={{ color: '#E0E7FF' }}
                      labelStyle={{ color: '#94A3B8', marginBottom: 4, fontWeight: 600 }}
                      formatter={(value: unknown) => [`${Number(value) || 0} milestones`, 'Completed']}
                    />
                    <Bar dataKey="milestonesCompleted" fill="#4F46E5" radius={[6, 6, 0, 0]} maxBarSize={42} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Activity</h2>
              <p className="card-subtitle">Live audit feed of milestones, billing, and tickets</p>
            </div>
          </div>

          <ul className="activity-list" style={{ overflowY: 'auto', maxHeight: 344 }}>
            {summary.recentActivity.length === 0 ? (
              <li className="state-box">No recent activity for this account yet.</li>
            ) : (
              summary.recentActivity.map((item) => (
                <li key={item.id} className="activity-item">
                  <span className={`activity-dot ${item.type}`} aria-hidden="true" />
                  <div className="activity-content">
                    <div className="activity-title">{item.title}</div>
                    <div className="activity-desc">{item.description}</div>
                    <div className="activity-meta">
                      <span>{item.actor}</span>
                      <span>·</span>
                      <span>{formatRelativeTime(item.timestamp)}</span>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>

      {/* Active Projects Snapshot */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Active Delivery Snapshot</h2>
            <p className="card-subtitle">Click any project to inspect milestones, approvals, and status</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('projects')}
          >
            View All Projects <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Project</th>
                {viewMode === 'admin' && <th>Client</th>}
                <th>Owner</th>
                <th>Progress</th>
                <th>Status</th>
                <th className="text-right">Target Date</th>
              </tr>
            </thead>
            <tbody>
              {summary.projectsSnapshot.map((proj) => (
                <tr
                  key={proj.id}
                  className="clickable-row"
                  onClick={() => onOpenProject(proj.id)}
                >
                  <td>
                    <div className="cell-primary">{proj.name}</div>
                    <div className="cell-secondary">{proj.code}</div>
                  </td>
                  {viewMode === 'admin' && <td>{proj.clientName}</td>}
                  <td className="nowrap">{proj.assignedOwner}</td>
                  <td>
                    <div className="progress-wrap">
                      <div className="progress-meta tabular-nums">
                        <span>
                          {proj.completedMilestones}/{proj.totalMilestones} milestones
                        </span>
                        <strong>{proj.progressPercent}%</strong>
                      </div>
                      <div className="progress-track">
                        <div
                          className={`progress-fill ${proj.progressPercent === 100 ? 'complete' : ''}`}
                          style={{ width: `${proj.progressPercent}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td>
                    <StatusBadge value={proj.status} />
                  </td>
                  <td className="text-right tabular-nums nowrap" style={{ color: 'var(--text-secondary)' }}>
                    {formatDate(proj.dueDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
