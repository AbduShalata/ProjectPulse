using System.Globalization;
using Microsoft.EntityFrameworkCore;
using ProjectPulse.Api.Data;
using ProjectPulse.Api.DTOs;
using ProjectPulse.Api.Models;

namespace ProjectPulse.Api.Services;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync(int? clientId = null);
}

public class DashboardService : IDashboardService
{
    private readonly AppDbContext _db;

    public DashboardService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync(int? clientId = null)
    {
        var now = DateTime.UtcNow;
        var currentMonthStart = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
        var previousMonthStart = currentMonthStart.AddMonths(-1);

        var projectsQuery = _db.Projects
            .AsNoTracking()
            .Include(p => p.Client)
            .Include(p => p.Milestones)
            .AsQueryable();

        var invoicesQuery = _db.Invoices.AsNoTracking().AsQueryable();
        var ticketsQuery = _db.SupportTickets.AsNoTracking().AsQueryable();
        var activityQuery = _db.ActivityLogs.AsNoTracking().AsQueryable();

        if (clientId.HasValue)
        {
            projectsQuery = projectsQuery.Where(p => p.ClientId == clientId.Value);
            invoicesQuery = invoicesQuery.Where(i => i.ClientId == clientId.Value);
            ticketsQuery = ticketsQuery.Where(t => t.ClientId == clientId.Value);
            activityQuery = activityQuery.Where(a => a.ClientId == clientId.Value);
        }

        var projects = await projectsQuery.ToListAsync();
        var invoices = await invoicesQuery.ToListAsync();
        var tickets = await ticketsQuery.ToListAsync();
        var recentActivities = await activityQuery
            .OrderByDescending(a => a.Timestamp)
            .Take(10)
            .Select(a => new ActivityLogDto(a.Id, a.ClientId, a.Type, a.Title, a.Description, a.Actor, a.Timestamp))
            .ToListAsync();

        var activeProjectsCount = projects.Count(p => p.Status != ProjectStatus.Completed);
        var inReviewProjectsCount = projects.Count(p => p.Status == ProjectStatus.InReview);
        var completedProjectsCount = projects.Count(p => p.Status == ProjectStatus.Completed);

        var revenueThisMonth = invoices
            .Where(i => i.Status == InvoiceStatus.Paid && (i.PaidDate ?? i.IssueDate) >= currentMonthStart)
            .Sum(i => i.TotalAmount);

        var revenuePreviousMonth = invoices
            .Where(i => i.Status == InvoiceStatus.Paid
                && (i.PaidDate ?? i.IssueDate) >= previousMonthStart
                && (i.PaidDate ?? i.IssueDate) < currentMonthStart)
            .Sum(i => i.TotalAmount);

        var revenueGrowthPercent = revenuePreviousMonth > 0
            ? Math.Round(((revenueThisMonth - revenuePreviousMonth) / revenuePreviousMonth) * 100m, 1)
            : (revenueThisMonth > 0 ? 100m : 0m);

        var outstandingBalance = invoices
            .Where(i => i.Status != InvoiceStatus.Paid)
            .Sum(i => i.TotalAmount);

        var pendingMilestoneApprovals = projects
            .SelectMany(p => p.Milestones)
            .Count(m => m.Status == MilestoneStatus.AwaitingApproval);

        var pendingInvoiceApprovals = invoices
            .Count(i => i.Status != InvoiceStatus.Paid && !i.IsApprovedByClient);

        var openTicketsCount = tickets.Count(t => t.Status != TicketStatus.Resolved);
        var highPriorityTicketsCount = tickets.Count(t => t.Status != TicketStatus.Resolved && t.Priority == TicketPriority.High);

        // Build 6-month trend (oldest -> current month)
        var monthlyTrends = new List<MonthlyTrendDto>();
        var allMilestones = projects.SelectMany(p => p.Milestones).ToList();

        for (var offset = -5; offset <= 0; offset++)
        {
            var bucketStart = currentMonthStart.AddMonths(offset);
            var bucketEnd = bucketStart.AddMonths(1);

            var paidTotal = invoices
                .Where(i => i.Status == InvoiceStatus.Paid
                    && (i.PaidDate ?? i.IssueDate) >= bucketStart
                    && (i.PaidDate ?? i.IssueDate) < bucketEnd)
                .Sum(i => i.TotalAmount);

            var invoicedTotal = invoices
                .Where(i => i.IssueDate >= bucketStart && i.IssueDate < bucketEnd)
                .Sum(i => i.TotalAmount);

            var milestonesDone = allMilestones
                .Count(m => m.IsCompleted
                    && (m.ApprovedAt ?? m.DueDate) >= bucketStart
                    && (m.ApprovedAt ?? m.DueDate) < bucketEnd);

            monthlyTrends.Add(new MonthlyTrendDto(
                bucketStart.ToString("MMM", CultureInfo.InvariantCulture),
                bucketStart.ToString("yyyy-MM", CultureInfo.InvariantCulture),
                paidTotal,
                invoicedTotal,
                milestonesDone
            ));
        }

        var totalSixMonths = monthlyTrends.Sum(t => t.RevenuePaid);

        var projectsSnapshot = projects
            .OrderBy(p => p.Status == ProjectStatus.Completed ? 1 : 0)
            .ThenBy(p => p.DueDate)
            .Take(5)
            .Select(p =>
            {
                var total = p.Milestones.Count;
                var completed = p.Milestones.Count(m => m.IsCompleted);
                var progress = total == 0
                    ? (p.Status == ProjectStatus.Completed ? 100 : 0)
                    : (int)Math.Round((double)completed / total * 100);

                return new ProjectSnapshotDto(
                    p.Id,
                    p.Code,
                    p.Name,
                    p.Client.Name,
                    p.AssignedOwner,
                    p.Status,
                    progress,
                    completed,
                    total,
                    p.DueDate
                );
            })
            .ToList();

        return new DashboardSummaryDto(
            activeProjectsCount,
            inReviewProjectsCount,
            completedProjectsCount,
            revenueThisMonth,
            revenuePreviousMonth,
            revenueGrowthPercent,
            totalSixMonths,
            outstandingBalance,
            pendingMilestoneApprovals + pendingInvoiceApprovals,
            pendingMilestoneApprovals,
            pendingInvoiceApprovals,
            openTicketsCount,
            highPriorityTicketsCount,
            monthlyTrends,
            recentActivities,
            projectsSnapshot
        );
    }
}
