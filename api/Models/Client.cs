using System.ComponentModel.DataAnnotations;

namespace ProjectPulse.Api.Models;

public class Client
{
    public int Id { get; set; }

    [Required, MaxLength(120)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(80)]
    public string Industry { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string ContactName { get; set; } = string.Empty;

    [Required, MaxLength(150)]
    public string ContactEmail { get; set; } = string.Empty;

    [MaxLength(250)]
    public string BillingAddress { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Project> Projects { get; set; } = new List<Project>();
    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
    public ICollection<SupportTicket> SupportTickets { get; set; } = new List<SupportTicket>();
}
