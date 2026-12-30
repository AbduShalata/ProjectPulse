namespace ProjectPulse.Api.Models;

public enum ProjectStatus
{
    InProgress,
    InReview,
    Completed
}

public enum MilestoneStatus
{
    Pending,
    InProgress,
    AwaitingApproval,
    Completed
}

public enum InvoiceStatus
{
    Paid,
    Pending,
    Overdue
}

public enum TicketPriority
{
    Low,
    Medium,
    High
}

public enum TicketStatus
{
    Open,
    InProgress,
    Resolved
}

public enum ActivityType
{
    Project,
    Milestone,
    Invoice,
    Ticket
}
