export type ViewMode = 'admin' | 'client';
export type NavSection = 'overview' | 'projects' | 'invoices' | 'support';

export type ProjectStatus = 'InProgress' | 'InReview' | 'Completed';
export type MilestoneStatus = 'Pending' | 'InProgress' | 'AwaitingApproval' | 'Completed';
export type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue';
export type TicketPriority = 'Low' | 'Medium' | 'High';
export type TicketStatus = 'Open' | 'InProgress' | 'Resolved';
export type ActivityType = 'Project' | 'Milestone' | 'Invoice' | 'Ticket';

export interface Client {
  id: number;
  name: string;
  industry: string;
  contactName: string;
  contactEmail: string;
  billingAddress: string;
  activeProjectsCount: number;
  totalBilled: number;
  openTicketsCount: number;
}

export interface ActivityLog {
  id: number;
  clientId: number | null;
  type: ActivityType;
  title: string;
  description: string;
  actor: string;
  timestamp: string;
}

export interface MonthlyTrend {
  monthLabel: string;
  yearMonth: string;
  revenuePaid: number;
  invoicedTotal: number;
  milestonesCompleted: number;
}

export interface ProjectSnapshot {
  id: number;
  code: string;
  name: string;
  clientName: string;
  assignedOwner: string;
  status: ProjectStatus;
  progressPercent: number;
  completedMilestones: number;
  totalMilestones: number;
  dueDate: string;
}

export interface DashboardSummary {
  activeProjectsCount: number;
  inReviewProjectsCount: number;
  completedProjectsCount: number;
  revenueThisMonth: number;
  revenuePreviousMonth: number;
  revenueGrowthPercent: number;
  totalRevenueSixMonths: number;
  outstandingBalance: number;
  pendingApprovalsCount: number;
  pendingMilestoneApprovalsCount: number;
  pendingInvoiceApprovalsCount: number;
  openTicketsCount: number;
  highPriorityTicketsCount: number;
  monthlyTrends: MonthlyTrend[];
  recentActivity: ActivityLog[];
  projectsSnapshot: ProjectSnapshot[];
}

export interface Milestone {
  id: number;
  projectId: number;
  title: string;
  description: string;
  dueDate: string;
  status: MilestoneStatus;
  isCompleted: boolean;
  requiresApproval: boolean;
  approvedBy: string | null;
  approvedAt: string | null;
  sortOrder: number;
}

export interface ProjectListItem {
  id: number;
  code: string;
  name: string;
  description: string;
  clientId: number;
  clientName: string;
  assignedOwner: string;
  ownerRole: string;
  status: ProjectStatus;
  budget: number;
  startDate: string;
  dueDate: string;
  progressPercent: number;
  completedMilestones: number;
  totalMilestones: number;
  pendingApprovals: number;
}

export interface ProjectDetail {
  id: number;
  code: string;
  name: string;
  description: string;
  clientId: number;
  clientName: string;
  clientContactName: string;
  assignedOwner: string;
  ownerRole: string;
  status: ProjectStatus;
  budget: number;
  startDate: string;
  dueDate: string;
  progressPercent: number;
  milestones: Milestone[];
}

export interface InvoiceLineItem {
  id: number;
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Invoice {
  id: number;
  invoiceNumber: string;
  clientId: number;
  clientName: string;
  clientContactName: string;
  clientContactEmail: string;
  clientBillingAddress: string;
  projectId: number | null;
  projectName: string | null;
  issueDate: string;
  dueDate: string;
  paidDate: string | null;
  status: InvoiceStatus;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  notes: string;
  isApprovedByClient: boolean;
  approvedAt: string | null;
  lineItems: InvoiceLineItem[];
}

export interface SupportTicket {
  id: number;
  ticketNumber: string;
  subject: string;
  description: string;
  category: string;
  clientId: number;
  clientName: string;
  projectId: number | null;
  projectName: string | null;
  priority: TicketPriority;
  status: TicketStatus;
  requesterName: string;
  assignedTo: string;
  resolutionNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectPayload {
  name: string;
  description: string;
  clientId: number;
  assignedOwner: string;
  ownerRole?: string;
  budget: number;
  dueDate?: string;
}

export interface CreateMilestonePayload {
  title: string;
  description?: string;
  dueDate?: string;
  requiresApproval: boolean;
}

export interface CreateInvoicePayload {
  clientId: number;
  projectId?: number | null;
  dueDate?: string;
  taxRate: number;
  notes?: string;
  lineItems: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
  }>;
}

export interface CreateTicketPayload {
  subject: string;
  description: string;
  category: string;
  clientId: number;
  projectId?: number | null;
  priority: TicketPriority;
  requesterName?: string;
}
