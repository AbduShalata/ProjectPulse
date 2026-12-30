using Microsoft.EntityFrameworkCore;
using ProjectPulse.Api.Data;
using ProjectPulse.Api.DTOs;
using ProjectPulse.Api.Models;

namespace ProjectPulse.Api.Services;

public interface IProjectService
{
    Task<List<ProjectListItemDto>> GetProjectsAsync(ProjectStatus? status = null, string? search = null, int? clientId = null);
    Task<ProjectDetailDto> GetProjectByIdAsync(int id);
    Task<ProjectDetailDto> CreateProjectAsync(CreateProjectRequest request);
    Task<ProjectDetailDto> UpdateProjectStatusAsync(int id, UpdateProjectStatusRequest request);
    Task<ProjectDetailDto> AddMilestoneAsync(int projectId, CreateMilestoneRequest request);
    Task<ProjectDetailDto> UpdateMilestoneAsync(int projectId, int milestoneId, UpdateMilestoneRequest request);
}

public class ProjectService : IProjectService
{
    private readonly AppDbContext _db;

    public ProjectService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<ProjectListItemDto>> GetProjectsAsync(ProjectStatus? status = null, string? search = null, int? clientId = null)
    {
        var query = _db.Projects
            .AsNoTracking()
            .Include(p => p.Client)
            .Include(p => p.Milestones)
            .AsQueryable();

        if (clientId.HasValue)
        {
            query = query.Where(p => p.ClientId == clientId.Value);
        }

        if (status.HasValue)
        {
            query = query.Where(p => p.Status == status.Value);
        }

        var projects = await query
            .OrderBy(p => p.Status == ProjectStatus.Completed ? 1 : 0)
            .ThenBy(p => p.DueDate)
            .ToListAsync();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLowerInvariant();
            projects = projects.Where(p =>
                p.Name.ToLowerInvariant().Contains(term) ||
                p.Code.ToLowerInvariant().Contains(term) ||
                p.Client.Name.ToLowerInvariant().Contains(term) ||
                p.AssignedOwner.ToLowerInvariant().Contains(term)
            ).ToList();
        }

        return projects.Select(p =>
        {
            var total = p.Milestones.Count;
            var completed = p.Milestones.Count(m => m.IsCompleted);
            var progress = CalculateProgress(p.Status, completed, total);
            var pendingApprovals = p.Milestones.Count(m => m.Status == MilestoneStatus.AwaitingApproval);

            return new ProjectListItemDto(
                p.Id,
                p.Code,
                p.Name,
                p.Description,
                p.ClientId,
                p.Client.Name,
                p.AssignedOwner,
                p.OwnerRole,
                p.Status,
                p.Budget,
                p.StartDate,
                p.DueDate,
                progress,
                completed,
                total,
                pendingApprovals
            );
        }).ToList();
    }

    public async Task<ProjectDetailDto> GetProjectByIdAsync(int id)
    {
        var project = await _db.Projects
            .AsNoTracking()
            .Include(p => p.Client)
            .Include(p => p.Milestones)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (project is null)
        {
            throw new KeyNotFoundException($"Project with ID {id} was not found.");
        }

        return MapDetail(project);
    }

    public async Task<ProjectDetailDto> CreateProjectAsync(CreateProjectRequest request)
    {
        var client = await _db.Clients.FindAsync(request.ClientId)
            ?? throw new KeyNotFoundException($"Client with ID {request.ClientId} was not found.");

        var maxId = await _db.Projects.Select(p => (int?)p.Id).MaxAsync() ?? 0;
        var code = $"PRJ-{101 + maxId}";
        var now = DateTime.UtcNow;

        var project = new Project
        {
            Code = code,
            Name = request.Name.Trim(),
            Description = request.Description.Trim(),
            ClientId = client.Id,
            AssignedOwner = request.AssignedOwner.Trim(),
            OwnerRole = string.IsNullOrWhiteSpace(request.OwnerRole) ? "Delivery Lead" : request.OwnerRole.Trim(),
            Status = ProjectStatus.InProgress,
            Budget = request.Budget,
            StartDate = request.StartDate ?? now,
            DueDate = request.DueDate ?? now.AddDays(45),
            CreatedAt = now,
            UpdatedAt = now,
            Milestones = new List<Milestone>
            {
                new()
                {
                    Title = "Kickoff & Architecture Alignment",
                    Description = "Scope verification, stakeholder roles, and delivery timeline sign-off.",
                    DueDate = (request.StartDate ?? now).AddDays(7),
                    Status = MilestoneStatus.InProgress,
                    IsCompleted = false,
                    RequiresApproval = true,
                    SortOrder = 1
                },
                new()
                {
                    Title = "Core Implementation & Staging Review",
                    Description = "Primary deliverable build deployed to staging environment.",
                    DueDate = (request.StartDate ?? now).AddDays(25),
                    Status = MilestoneStatus.Pending,
                    IsCompleted = false,
                    RequiresApproval = true,
                    SortOrder = 2
                },
                new()
                {
                    Title = "Final Acceptance & Handover",
                    Description = "Client UAT sign-off and production deployment.",
                    DueDate = request.DueDate ?? now.AddDays(45),
                    Status = MilestoneStatus.Pending,
                    IsCompleted = false,
                    RequiresApproval = true,
                    SortOrder = 3
                }
            }
        };

        _db.Projects.Add(project);
        _db.ActivityLogs.Add(new ActivityLog
        {
            ClientId = client.Id,
            Type = ActivityType.Project,
            Title = $"New project {code} created",
            Description = $"{project.Name} assigned to {project.AssignedOwner} for {client.Name}.",
            Actor = project.AssignedOwner,
            Timestamp = now
        });

        await _db.SaveChangesAsync();
        return await GetProjectByIdAsync(project.Id);
    }

    public async Task<ProjectDetailDto> UpdateProjectStatusAsync(int id, UpdateProjectStatusRequest request)
    {
        var project = await _db.Projects
            .Include(p => p.Client)
            .Include(p => p.Milestones)
            .FirstOrDefaultAsync(p => p.Id == id)
            ?? throw new KeyNotFoundException($"Project with ID {id} was not found.");

        project.Status = request.Status;
        project.UpdatedAt = DateTime.UtcNow;

        var statusLabel = request.Status switch
        {
            ProjectStatus.InProgress => "In Progress",
            ProjectStatus.InReview => "In Review",
            ProjectStatus.Completed => "Completed",
            _ => request.Status.ToString()
        };

        _db.ActivityLogs.Add(new ActivityLog
        {
            ClientId = project.ClientId,
            Type = ActivityType.Project,
            Title = $"Project status updated to {statusLabel}",
            Description = $"{project.Code} — {project.Name} moved to {statusLabel}.",
            Actor = string.IsNullOrWhiteSpace(request.Actor) ? project.AssignedOwner : request.Actor.Trim(),
            Timestamp = DateTime.UtcNow
        });

        await _db.SaveChangesAsync();
        return MapDetail(project);
    }

    public async Task<ProjectDetailDto> AddMilestoneAsync(int projectId, CreateMilestoneRequest request)
    {
        var project = await _db.Projects
            .Include(p => p.Client)
            .Include(p => p.Milestones)
            .FirstOrDefaultAsync(p => p.Id == projectId)
            ?? throw new KeyNotFoundException($"Project with ID {projectId} was not found.");

        var nextOrder = project.Milestones.Any() ? project.Milestones.Max(m => m.SortOrder) + 1 : 1;
        var milestone = new Milestone
        {
            ProjectId = project.Id,
            Title = request.Title.Trim(),
            Description = request.Description?.Trim() ?? string.Empty,
            DueDate = request.DueDate ?? project.DueDate,
            Status = MilestoneStatus.Pending,
            IsCompleted = false,
            RequiresApproval = request.RequiresApproval,
            SortOrder = nextOrder
        };

        project.Milestones.Add(milestone);
        project.UpdatedAt = DateTime.UtcNow;

        _db.ActivityLogs.Add(new ActivityLog
        {
            ClientId = project.ClientId,
            Type = ActivityType.Milestone,
            Title = "Milestone added to roadmap",
            Description = $"Added \"{milestone.Title}\" to {project.Name}.",
            Actor = project.AssignedOwner,
            Timestamp = DateTime.UtcNow
        });

        await _db.SaveChangesAsync();
        return MapDetail(project);
    }

    public async Task<ProjectDetailDto> UpdateMilestoneAsync(int projectId, int milestoneId, UpdateMilestoneRequest request)
    {
        var project = await _db.Projects
            .Include(p => p.Client)
            .Include(p => p.Milestones)
            .FirstOrDefaultAsync(p => p.Id == projectId)
            ?? throw new KeyNotFoundException($"Project with ID {projectId} was not found.");

        var milestone = project.Milestones.FirstOrDefault(m => m.Id == milestoneId)
            ?? throw new KeyNotFoundException($"Milestone with ID {milestoneId} was not found in project {projectId}.");

        var actor = string.IsNullOrWhiteSpace(request.Actor) ? "Operations Team" : request.Actor.Trim();
        string activityTitle;

        if (request.Approve == true)
        {
            milestone.IsCompleted = true;
            milestone.Status = MilestoneStatus.Completed;
            milestone.ApprovedBy = actor;
            milestone.ApprovedAt = DateTime.UtcNow;
            activityTitle = "Milestone approved by client";
        }
        else if (request.Status.HasValue)
        {
            milestone.Status = request.Status.Value;
            milestone.IsCompleted = request.Status.Value == MilestoneStatus.Completed;
            if (milestone.IsCompleted && milestone.ApprovedAt is null)
            {
                milestone.ApprovedAt = DateTime.UtcNow;
                milestone.ApprovedBy = actor;
            }
            activityTitle = request.Status.Value == MilestoneStatus.AwaitingApproval
                ? "Milestone submitted for approval"
                : $"Milestone marked {request.Status.Value}";
        }
        else if (request.IsCompleted.HasValue)
        {
            milestone.IsCompleted = request.IsCompleted.Value;
            milestone.Status = request.IsCompleted.Value ? MilestoneStatus.Completed : MilestoneStatus.InProgress;
            if (milestone.IsCompleted)
            {
                milestone.ApprovedAt = DateTime.UtcNow;
                milestone.ApprovedBy ??= actor;
            }
            else
            {
                milestone.ApprovedAt = null;
                milestone.ApprovedBy = null;
            }
            activityTitle = milestone.IsCompleted ? "Milestone completed" : "Milestone reopened";
        }
        else
        {
            throw new ArgumentException("At least one field (isCompleted, status, or approve) must be supplied.");
        }

        project.UpdatedAt = DateTime.UtcNow;

        _db.ActivityLogs.Add(new ActivityLog
        {
            ClientId = project.ClientId,
            Type = ActivityType.Milestone,
            Title = activityTitle,
            Description = $"\"{milestone.Title}\" on {project.Name}.",
            Actor = actor,
            Timestamp = DateTime.UtcNow
        });

        await _db.SaveChangesAsync();
        return MapDetail(project);
    }

    private static int CalculateProgress(ProjectStatus status, int completed, int total)
    {
        if (total == 0)
        {
            return status == ProjectStatus.Completed ? 100 : 0;
        }
        return (int)Math.Round((double)completed / total * 100);
    }

    private static ProjectDetailDto MapDetail(Project p)
    {
        var ordered = p.Milestones.OrderBy(m => m.SortOrder).ThenBy(m => m.DueDate).ToList();
        var completed = ordered.Count(m => m.IsCompleted);
        var progress = CalculateProgress(p.Status, completed, ordered.Count);

        return new ProjectDetailDto(
            p.Id,
            p.Code,
            p.Name,
            p.Description,
            p.ClientId,
            p.Client.Name,
            p.Client.ContactName,
            p.AssignedOwner,
            p.OwnerRole,
            p.Status,
            p.Budget,
            p.StartDate,
            p.DueDate,
            progress,
            ordered.Select(m => new MilestoneDto(
                m.Id,
                m.ProjectId,
                m.Title,
                m.Description,
                m.DueDate,
                m.Status,
                m.IsCompleted,
                m.RequiresApproval,
                m.ApprovedBy,
                m.ApprovedAt,
                m.SortOrder
            )).ToList()
        );
    }
}
