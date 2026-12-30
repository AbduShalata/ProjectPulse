import React from 'react';
import { Building2, Menu, ShieldCheck } from 'lucide-react';
import type { Client, NavSection, ViewMode } from '../types';

interface TopBarProps {
  activeSection: NavSection;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  clients: Client[];
  selectedClientId: number | null;
  onSelectClient: (clientId: number) => void;
  onOpenMobileMenu: () => void;
}

const SECTION_TITLES: Record<NavSection, string> = {
  overview: 'Executive Overview',
  projects: 'Projects & Milestones',
  invoices: 'Invoices & Approvals',
  support: 'Support & Requests',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  viewMode,
  onChangeViewMode,
  clients,
  selectedClientId,
  onSelectClient,
  onOpenMobileMenu,
}) => {
  const activeClient = clients.find((c) => c.id === selectedClientId) ?? clients[0];

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <div className="topbar-title-group">
          <div className="topbar-title">{SECTION_TITLES[activeSection]}</div>
          <div className="topbar-subtitle">
            {viewMode === 'admin' ? (
              <span>Agency Operations · All {clients.length || 5} Client Accounts</span>
            ) : (
              <span>
                Client Portal · {activeClient ? activeClient.name : 'Selected Organization'}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="topbar-right">
        {viewMode === 'client' && clients.length > 0 && (
          <select
            id="topbar-client-select"
            aria-label="Select client portal"
            className="topbar-client-select"
            value={activeClient?.id ?? ''}
            onChange={(e) => onSelectClient(Number(e.target.value))}
          >
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
        )}

        <div className="mode-switcher" role="group" aria-label="Demo view mode">
          <button
            id="topbar-role-admin"
            type="button"
            className={`mode-switch-btn ${viewMode === 'admin' ? 'active' : ''}`}
            onClick={() => onChangeViewMode('admin')}
          >
            <ShieldCheck size={14} />
            Admin View
          </button>
          <button
            id="topbar-role-client"
            type="button"
            className={`mode-switch-btn ${viewMode === 'client' ? 'active' : ''}`}
            onClick={() => onChangeViewMode('client')}
          >
            <Building2 size={14} />
            Client View
          </button>
        </div>
      </div>
    </header>
  );
};
