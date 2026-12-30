using System.ComponentModel.DataAnnotations;

namespace ProjectPulse.Api.Models;

public class Project
{
    public int Id { get; set; }

    [Required, MaxLength(20)]
    public string Code { get; set; } = string.Empty;

    [Required, MaxLength(150)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string Description { get; set; } = string.Empty;

    public int ClientId { get; set; }
    public Client Client { get; set; } = null!;

    [Required, MaxLength(100)]
    public string AssignedOwner { get; set; } = string.Empty;

    [MaxLength(80)]
    public string OwnerRole { get; set; } = "Delivery Lead";

    public ProjectStatus Status { get; set; } = ProjectStatus.InProgress;

    public decimal Budget { get; set; }

    public DateTime StartDate { get; set; }
    public DateTime DueDate { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Milestone> Milestones { get; set; } = new List<Milestone>();
    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
    public ICollection<SupportTicket> SupportTickets { get; set; } = new List<SupportTicket>();
}
