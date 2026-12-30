using System.ComponentModel.DataAnnotations;
using ProjectPulse.Api.Models;

namespace ProjectPulse.Api.DTOs;

public record ClientDto(
    int Id,
    string Name,
    string Industry,
    string ContactName,
    string ContactEmail,
    string BillingAddress,
    int ActiveProjectsCount,
    decimal TotalBilled,
    int OpenTicketsCount
);

public record ActivityLogDto(
    int Id,
    int? ClientId,
    ActivityType Type,
    string Title,
    string Description,
    string Actor,
    DateTime Timestamp
);

public record MonthlyTrendDto(
    string MonthLabel,
    string YearMonth,
    decimal RevenuePaid,
    decimal InvoicedTotal,
    int MilestonesCompleted
);

public record ProjectSnapshotDto(
    int Id,
    string Code,
    string Name,
    string ClientName,
    string AssignedOwner,
    ProjectStatus Status,
    int ProgressPercent,
    int CompletedMilestones,
    int TotalMilestones,
    DateTime DueDate
);

public record DashboardSummaryDto(
    int ActiveProjectsCount,
    int InReviewProjectsCount,
    int CompletedProjectsCount,
    decimal RevenueThisMonth,
    decimal RevenuePreviousMonth,
    decimal RevenueGrowthPercent,
    decimal TotalRevenueSixMonths,
    decimal OutstandingBalance,
    int PendingApprovalsCount,
    int PendingMilestoneApprovalsCount,
    int PendingInvoiceApprovalsCount,
    int OpenTicketsCount,
    int HighPriorityTicketsCount,
    List<MonthlyTrendDto> MonthlyTrends,
    List<ActivityLogDto> RecentActivity,
    List<ProjectSnapshotDto> ProjectsSnapshot
);
