import React from 'react';
import {
  FileText,
  FolderKanban,
  LayoutDashboard,
  LifeBuoy,
  X,
} from 'lucide-react';
import type { Client, NavSection, ViewMode } from '../types';
import { getInitials } from '../utils/format';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  clients: Client[];
  selectedClientId: number | null;
  onSelectClient: (clientId: number) => void;
  counts: {
    activeProjects: number;
    pendingInvoices: number;
    openTickets: number;
  };
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  viewMode,
  onChangeViewMode,
  clients,
  selectedClientId,
  onSelectClient,
  counts,
  mobileOpen,
  onCloseMobile,
}) => {
  const selectedClient = clients.find((c) => c.id === selectedClientId) ?? clients[0];

  const navItems: Array<{
    id: NavSection;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard size={17} strokeWidth={1.8} />,
    },
    {
      id: 'projects',
      label: 'Projects',
      icon: <FolderKanban size={17} strokeWidth={1.8} />,
      badge: counts.activeProjects,
    },
    {
      id: 'invoices',
      label: 'Invoices & Approvals',
      icon: <FileText size={17} strokeWidth={1.8} />,
      badge: counts.pendingInvoices > 0 ? counts.pendingInvoices : undefined,
    },
    {
      id: 'support',
      label: 'Support Tracker',
      icon: <LifeBuoy size={17} strokeWidth={1.8} />,
      badge: counts.openTickets > 0 ? counts.openTickets : undefined,
    },
  ];

  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <div className="brand-lockup">
            <div className="brand-mark" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 12h4l3-7 4 14 3-7h4"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <div className="brand-name">ProjectPulse</div>
              <div className="brand-tagline">Operations &amp; Client Portal</div>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Workspace</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              type="button"
              className={`nav-item ${activeSection === item.id ? 'active' : ''}`}
              onClick={() => handleNavClick(item.id)}
            >
              <span className="nav-item-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && <span className="nav-badge">{item.badge}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="demo-box">
            <div className="demo-box-header">
              <span className="demo-label">Demo Mode</span>
              <span className="demo-pill">Instant Switch</span>
            </div>

            <div className="demo-role-tabs" role="tablist" aria-label="Workspace perspective">
              <button
                id="sidebar-role-admin"
                type="button"
                role="tab"
                aria-selected={viewMode === 'admin'}
                className={`demo-role-btn ${viewMode === 'admin' ? 'active' : ''}`}
                onClick={() => onChangeViewMode('admin')}
              >
                Admin View
              </button>
              <button
                id="sidebar-role-client"
                type="button"
                role="tab"
                aria-selected={viewMode === 'client'}
                className={`demo-role-btn ${viewMode === 'client' ? 'active' : ''}`}
                onClick={() => onChangeViewMode('client')}
              >
                Client View
              </button>
            </div>

            {viewMode === 'client' && clients.length > 0 && (
              <div className="demo-client-picker">
                <label htmlFor="sidebar-client-select">Viewing portal as</label>
                <select
                  id="sidebar-client-select"
                  className="demo-client-select"
                  value={selectedClient?.id ?? ''}
                  onChange={(e) => onSelectClient(Number(e.target.value))}
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="sidebar-user">
            <span className="avatar avatar-dark">
              {viewMode === 'admin'
                ? 'EV'
                : getInitials(selectedClient?.contactName ?? 'Client User')}
            </span>
            <div style={{ minWidth: 0 }}>
              <div className="sidebar-user-name">
                {viewMode === 'admin'
                  ? 'Elena Vance'
                  : (selectedClient?.contactName ?? 'Client Stakeholder')}
              </div>
              <div className="sidebar-user-role">
                {viewMode === 'admin'
                  ? 'Agency Operations Lead'
                  : (selectedClient?.name ?? 'Client Portal')}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
