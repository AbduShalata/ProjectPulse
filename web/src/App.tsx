import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from './api/client';
import { ProjectDetailDrawer } from './components/ProjectDetailDrawer';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardPage } from './pages/DashboardPage';
import { InvoicesPage } from './pages/InvoicesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { TicketsPage } from './pages/TicketsPage';
import type {
  Client,
  DashboardSummary,
  Invoice,
  NavSection,
  ProjectDetail,
  ProjectListItem,
  SupportTicket,
  ViewMode,
} from './types';

interface ToastItem {
  id: number;
  message: string;
  isError?: boolean;
}

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [viewMode, setViewMode] = useState<ViewMode>('admin');
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [dashboard, setDashboard] = useState<DashboardSummary | null>(null);
  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeProject, setActiveProject] = useState<ProjectDetail | null>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((message: string, isError = false) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, isError }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const scopedClientId = viewMode === 'client' ? selectedClientId : null;
  const activeClient = clients.find((c) => c.id === selectedClientId) ?? clients[0];
  const actorName =
    viewMode === 'admin' ? 'Elena Vance' : (activeClient?.contactName ?? 'Client Stakeholder');

  // Load client directory once on mount
  useEffect(() => {
    let active = true;
    api
      .getClients()
      .then((list) => {
        if (!active) return;
        setClients(list);
        if (list.length > 0) {
          // Default Client View to Meridian Health Group so demo showcases rich data immediately
          const meridian = list.find((c) => c.name.includes('Meridian')) ?? list[0];
          setSelectedClientId(meridian.id);
        }
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Unable to reach ProjectPulse API. Ensure the backend server is running on port 5050.'
        );
      });
    return () => {
      active = false;
    };
  }, []);

  const refreshData = useCallback(async () => {
    if (viewMode === 'client' && selectedClientId === null) return;
    setLoading(true);
    setLoadError(null);
    try {
      const [dashData, projData, invData, ticketData] = await Promise.all([
        api.getDashboard(scopedClientId),
        api.getProjects({ clientId: scopedClientId }),
        api.getInvoices({ clientId: scopedClientId }),
        api.getTickets({ clientId: scopedClientId }),
      ]);
      setDashboard(dashData);
      setProjects(projData);
      setInvoices(invData);
      setTickets(ticketData);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Failed to load workspace data from the ProjectPulse API.'
      );
    } finally {
      setLoading(false);
    }
  }, [scopedClientId, viewMode, selectedClientId]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleOpenProject = async (projectId: number) => {
    setDrawerLoading(true);
    try {
      const detail = await api.getProjectDetail(projectId);
      setActiveProject(detail);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load project details', true);
    } finally {
      setDrawerLoading(false);
    }
  };

  const handleProjectUpdated = (updated: ProjectDetail) => {
    setActiveProject(updated);
    refreshData();
  };

  const handleChangeViewMode = (mode: ViewMode) => {
    setViewMode(mode);
    setActiveProject(null);
    if (mode === 'client' && selectedClientId === null && clients.length > 0) {
      setSelectedClientId(clients[0].id);
    }
  };

  const sidebarCounts = {
    activeProjects: projects.filter((p) => p.status !== 'Completed').length,
    pendingInvoices: invoices.filter((i) => i.status !== 'Paid').length,
    openTickets: tickets.filter((t) => t.status !== 'Resolved').length,
  };

  const handleSelectSection = (section: NavSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        viewMode={viewMode}
        onChangeViewMode={handleChangeViewMode}
        clients={clients}
        selectedClientId={selectedClientId}
        onSelectClient={setSelectedClientId}
        counts={sidebarCounts}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="main-area">
        <TopBar
          activeSection={activeSection}
          viewMode={viewMode}
          onChangeViewMode={handleChangeViewMode}
          clients={clients}
          selectedClientId={selectedClientId}
          onSelectClient={setSelectedClientId}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="page-content">
          {loadError ? (
            <div className="card state-box">
              <AlertCircle size={30} color="#B91C1C" />
              <div className="state-title">Could not connect to ProjectPulse API</div>
              <p style={{ maxWidth: 460, margin: '6px auto 16px' }}>{loadError}</p>
              <button type="button" className="btn btn-primary" onClick={refreshData}>
                Retry Connection
              </button>
            </div>
          ) : (
            <>
              {activeSection === 'overview' && (
                <DashboardPage
                  summary={dashboard}
                  loading={loading}
                  viewMode={viewMode}
                  clientName={activeClient?.name}
                  onNavigate={handleSelectSection}
                  onOpenProject={handleOpenProject}
                />
              )}

              {activeSection === 'projects' && (
                <ProjectsPage
                  projects={projects}
                  clients={clients}
                  loading={loading}
                  viewMode={viewMode}
                  onOpenProject={handleOpenProject}
                  onProjectCreated={() => refreshData()}
                  onNotify={notify}
                />
              )}

              {activeSection === 'invoices' && (
                <InvoicesPage
                  invoices={invoices}
                  clients={clients}
                  projects={projects}
                  loading={loading}
                  viewMode={viewMode}
                  actorName={actorName}
                  onRefreshAll={refreshData}
                  onNotify={notify}
                />
              )}

              {activeSection === 'support' && (
                <TicketsPage
                  tickets={tickets}
                  clients={clients}
                  projects={projects}
                  loading={loading}
                  viewMode={viewMode}
                  selectedClientId={selectedClientId}
                  actorName={actorName}
                  onRefreshAll={refreshData}
                  onNotify={notify}
                />
              )}
            </>
          )}
        </main>
      </div>

      <ProjectDetailDrawer
        project={activeProject}
        loading={drawerLoading}
        viewMode={viewMode}
        actorName={actorName}
        onClose={() => setActiveProject(null)}
        onProjectUpdated={handleProjectUpdated}
        onNotify={notify}
      />

      {toasts.length > 0 && (
        <div className="toast-container" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast ${t.isError ? 'error' : ''}`}>
              {t.isError ? <AlertCircle size={15} /> : <CheckCircle2 size={15} color="#34D399" />}
              <span>{t.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
