using System.ComponentModel.DataAnnotations;

namespace ProjectPulse.Api.Models;

public class ActivityLog
{
    public int Id { get; set; }

    public int? ClientId { get; set; }

    public ActivityType Type { get; set; }

    [Required, MaxLength(160)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(400)]
    public string Description { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Actor { get; set; } = string.Empty;

    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
