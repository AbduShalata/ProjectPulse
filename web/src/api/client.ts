import type {
  Client,
  CreateInvoicePayload,
  CreateMilestonePayload,
  CreateProjectPayload,
  CreateTicketPayload,
  DashboardSummary,
  Invoice,
  InvoiceStatus,
  MilestoneStatus,
  ProjectDetail,
  ProjectListItem,
  ProjectStatus,
  SupportTicket,
  TicketPriority,
  TicketStatus,
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {};
  if (init?.body) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      ...headers,
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    const rawText = await response.text().catch(() => '');
    if (rawText) {
      try {
        const errorBody = JSON.parse(rawText);
        message = errorBody.detail || errorBody.title || message;
      } catch {
        message = `${message}: ${rawText.slice(0, 140)}`;
      }
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

function buildQuery(params: Record<string, string | number | null | undefined>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

export const api = {
  getClients: () => request<Client[]>('/api/clients'),

  getDashboard: (clientId?: number | null) =>
    request<DashboardSummary>(`/api/dashboard${buildQuery({ clientId })}`),

  getProjects: (filters?: {
    status?: ProjectStatus | 'All';
    search?: string;
    clientId?: number | null;
  }) =>
    request<ProjectListItem[]>(
      `/api/projects${buildQuery({
        status: filters?.status && filters.status !== 'All' ? filters.status : undefined,
        search: filters?.search,
        clientId: filters?.clientId,
      })}`
    ),

  getProjectDetail: (id: number) => request<ProjectDetail>(`/api/projects/${id}`),

  createProject: (payload: CreateProjectPayload) =>
    request<ProjectDetail>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateProjectStatus: (id: number, status: ProjectStatus, actor?: string) =>
    request<ProjectDetail>(`/api/projects/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, actor }),
    }),

  addMilestone: (projectId: number, payload: CreateMilestonePayload) =>
    request<ProjectDetail>(`/api/projects/${projectId}/milestones`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateMilestone: (
    projectId: number,
    milestoneId: number,
    payload: {
      isCompleted?: boolean;
      status?: MilestoneStatus;
      approve?: boolean;
      actor?: string;
    }
  ) =>
    request<ProjectDetail>(`/api/projects/${projectId}/milestones/${milestoneId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getInvoices: (filters?: {
    status?: InvoiceStatus | 'All';
    search?: string;
    clientId?: number | null;
  }) =>
    request<Invoice[]>(
      `/api/invoices${buildQuery({
        status: filters?.status && filters.status !== 'All' ? filters.status : undefined,
        search: filters?.search,
        clientId: filters?.clientId,
      })}`
    ),

  createInvoice: (payload: CreateInvoicePayload) =>
    request<Invoice>('/api/invoices', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  markInvoicePaid: (id: number, actor?: string) =>
    request<Invoice>(`/api/invoices/${id}/pay`, {
      method: 'PATCH',
      body: JSON.stringify({ actor }),
    }),

  approveInvoice: (id: number, actor?: string) =>
    request<Invoice>(`/api/invoices/${id}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ actor }),
    }),

  getTickets: (filters?: {
    status?: TicketStatus | 'All';
    priority?: TicketPriority | 'All';
    search?: string;
    clientId?: number | null;
  }) =>
    request<SupportTicket[]>(
      `/api/tickets${buildQuery({
        status: filters?.status && filters.status !== 'All' ? filters.status : undefined,
        priority: filters?.priority && filters.priority !== 'All' ? filters.priority : undefined,
        search: filters?.search,
        clientId: filters?.clientId,
      })}`
    ),

  createTicket: (payload: CreateTicketPayload) =>
    request<SupportTicket>('/api/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateTicket: (
    id: number,
    payload: {
      status?: TicketStatus;
      priority?: TicketPriority;
      assignedTo?: string;
      resolutionNote?: string;
      actor?: string;
    }
  ) =>
    request<SupportTicket>(`/api/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};
