using System.ComponentModel.DataAnnotations;
using ProjectPulse.Api.Models;

namespace ProjectPulse.Api.DTOs;

public record MilestoneDto(
    int Id,
    int ProjectId,
    string Title,
    string Description,
    DateTime DueDate,
    MilestoneStatus Status,
    bool IsCompleted,
    bool RequiresApproval,
    string? ApprovedBy,
    DateTime? ApprovedAt,
    int SortOrder
);

public record ProjectListItemDto(
    int Id,
    string Code,
    string Name,
    string Description,
    int ClientId,
    string ClientName,
    string AssignedOwner,
    string OwnerRole,
    ProjectStatus Status,
    decimal Budget,
    DateTime StartDate,
    DateTime DueDate,
    int ProgressPercent,
    int CompletedMilestones,
    int TotalMilestones,
    int PendingApprovals
);

public record ProjectDetailDto(
    int Id,
    string Code,
    string Name,
    string Description,
    int ClientId,
    string ClientName,
    string ClientContactName,
    string AssignedOwner,
    string OwnerRole,
    ProjectStatus Status,
    decimal Budget,
    DateTime StartDate,
    DateTime DueDate,
    int ProgressPercent,
    List<MilestoneDto> Milestones
);

public record CreateProjectRequest(
    [Required, MaxLength(150)] string Name,
    [MaxLength(1000)] string Description,
    [Required] int ClientId,
    [Required, MaxLength(100)] string AssignedOwner,
    [MaxLength(80)] string? OwnerRole,
    [Range(0, 10000000)] decimal Budget,
    DateTime? StartDate,
    DateTime? DueDate
);

public record UpdateProjectStatusRequest(
    [Required] ProjectStatus Status,
    string? Actor
);

public record CreateMilestoneRequest(
    [Required, MaxLength(150)] string Title,
    [MaxLength(500)] string? Description,
    DateTime? DueDate,
    bool RequiresApproval = false
);

public record UpdateMilestoneRequest(
    bool? IsCompleted,
    MilestoneStatus? Status,
    bool? Approve,
    string? Actor
);
