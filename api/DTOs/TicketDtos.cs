using System.ComponentModel.DataAnnotations;
using ProjectPulse.Api.Models;

namespace ProjectPulse.Api.DTOs;

public record TicketDto(
    int Id,
    string TicketNumber,
    string Subject,
    string Description,
    string Category,
    int ClientId,
    string ClientName,
    int? ProjectId,
    string? ProjectName,
    TicketPriority Priority,
    TicketStatus Status,
    string RequesterName,
    string AssignedTo,
    string? ResolutionNote,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record CreateTicketRequest(
    [Required, MaxLength(180)] string Subject,
    [Required, MaxLength(1500)] string Description,
    [MaxLength(60)] string? Category,
    [Required] int ClientId,
    int? ProjectId,
    TicketPriority Priority = TicketPriority.Medium,
    [MaxLength(100)] string? RequesterName = null
);

public record UpdateTicketRequest(
    TicketStatus? Status,
    TicketPriority? Priority,
    [MaxLength(100)] string? AssignedTo,
    [MaxLength(1000)] string? ResolutionNote,
    string? Actor
);
