using System.ComponentModel.DataAnnotations;

namespace ProjectPulse.Api.Models;

public class SupportTicket
{
    public int Id { get; set; }

    [Required, MaxLength(20)]
    public string TicketNumber { get; set; } = string.Empty;

    [Required, MaxLength(180)]
    public string Subject { get; set; } = string.Empty;

    [MaxLength(1500)]
    public string Description { get; set; } = string.Empty;

    [MaxLength(60)]
    public string Category { get; set; } = "Technical";

    public int ClientId { get; set; }
    public Client Client { get; set; } = null!;

    public int? ProjectId { get; set; }
    public Project? Project { get; set; }

    public TicketPriority Priority { get; set; } = TicketPriority.Medium;
    public TicketStatus Status { get; set; } = TicketStatus.Open;

    [MaxLength(100)]
    public string RequesterName { get; set; } = string.Empty;

    [MaxLength(100)]
    public string AssignedTo { get; set; } = "Operations Desk";

    [MaxLength(1000)]
    public string? ResolutionNote { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
