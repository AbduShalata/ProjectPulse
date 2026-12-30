using Microsoft.EntityFrameworkCore;
using ProjectPulse.Api.Data;
using ProjectPulse.Api.DTOs;
using ProjectPulse.Api.Models;

namespace ProjectPulse.Api.Services;

public interface ITicketService
{
    Task<List<TicketDto>> GetTicketsAsync(TicketStatus? status = null, TicketPriority? priority = null, string? search = null, int? clientId = null);
    Task<TicketDto> CreateTicketAsync(CreateTicketRequest request);
    Task<TicketDto> UpdateTicketAsync(int id, UpdateTicketRequest request);
}

public class TicketService : ITicketService
{
    private readonly AppDbContext _db;

    public TicketService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<TicketDto>> GetTicketsAsync(TicketStatus? status = null, TicketPriority? priority = null, string? search = null, int? clientId = null)
    {
        var query = _db.SupportTickets
            .AsNoTracking()
            .Include(t => t.Client)
            .Include(t => t.Project)
            .AsQueryable();

        if (clientId.HasValue)
        {
            query = query.Where(t => t.ClientId == clientId.Value);
        }

        if (status.HasValue)
        {
            query = query.Where(t => t.Status == status.Value);
        }

        if (priority.HasValue)
        {
            query = query.Where(t => t.Priority == priority.Value);
        }

        var tickets = await query
            .OrderBy(t => t.Status == TicketStatus.Resolved ? 1 : 0)
            .ThenByDescending(t => t.Priority)
            .ThenByDescending(t => t.CreatedAt)
            .ToListAsync();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLowerInvariant();
            tickets = tickets.Where(t =>
                t.TicketNumber.ToLowerInvariant().Contains(term) ||
                t.Subject.ToLowerInvariant().Contains(term) ||
                t.Client.Name.ToLowerInvariant().Contains(term) ||
                t.Category.ToLowerInvariant().Contains(term)
            ).ToList();
        }

        return tickets.Select(MapTicket).ToList();
    }

    public async Task<TicketDto> CreateTicketAsync(CreateTicketRequest request)
    {
        var client = await _db.Clients.FindAsync(request.ClientId)
            ?? throw new KeyNotFoundException($"Client with ID {request.ClientId} was not found.");

        Project? project = null;
        if (request.ProjectId.HasValue)
        {
            project = await _db.Projects.FindAsync(request.ProjectId.Value)
                ?? throw new KeyNotFoundException($"Project with ID {request.ProjectId.Value} was not found.");
        }

        var nextNum = 201 + await _db.SupportTickets.CountAsync();
        var ticketNumber = $"SUP-{nextNum}";
        while (await _db.SupportTickets.AnyAsync(t => t.TicketNumber == ticketNumber))
        {
            nextNum++;
            ticketNumber = $"SUP-{nextNum}";
        }

        var now = DateTime.UtcNow;
        var requester = string.IsNullOrWhiteSpace(request.RequesterName) ? client.ContactName : request.RequesterName.Trim();

        var ticket = new SupportTicket
        {
            TicketNumber = ticketNumber,
            Subject = request.Subject.Trim(),
            Description = request.Description.Trim(),
            Category = string.IsNullOrWhiteSpace(request.Category) ? "Technical" : request.Category.Trim(),
            ClientId = client.Id,
            ProjectId = project?.Id,
            Priority = request.Priority,
            Status = TicketStatus.Open,
            RequesterName = requester,
            AssignedTo = project?.AssignedOwner ?? "Operations Desk",
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.SupportTickets.Add(ticket);
        _db.ActivityLogs.Add(new ActivityLog
        {
            ClientId = client.Id,
            Type = ActivityType.Ticket,
            Title = $"Support ticket {ticketNumber} opened",
            Description = $"{ticket.Priority} priority: {ticket.Subject}",
            Actor = requester,
            Timestamp = now
        });

        await _db.SaveChangesAsync();

        var created = await _db.SupportTickets
            .AsNoTracking()
            .Include(t => t.Client)
            .Include(t => t.Project)
            .FirstAsync(t => t.Id == ticket.Id);

        return MapTicket(created);
    }

    public async Task<TicketDto> UpdateTicketAsync(int id, UpdateTicketRequest request)
    {
        var ticket = await _db.SupportTickets
            .Include(t => t.Client)
            .Include(t => t.Project)
            .FirstOrDefaultAsync(t => t.Id == id)
            ?? throw new KeyNotFoundException($"Support ticket with ID {id} was not found.");

        var previousStatus = ticket.Status;

        if (request.Status.HasValue)
        {
            ticket.Status = request.Status.Value;
        }

        if (request.Priority.HasValue)
        {
            ticket.Priority = request.Priority.Value;
        }

        if (!string.IsNullOrWhiteSpace(request.AssignedTo))
        {
            ticket.AssignedTo = request.AssignedTo.Trim();
        }

        if (request.ResolutionNote is not null)
        {
            ticket.ResolutionNote = request.ResolutionNote.Trim();
        }

        ticket.UpdatedAt = DateTime.UtcNow;

        if (request.Status.HasValue && request.Status.Value != previousStatus)
        {
            var statusLabel = request.Status.Value == TicketStatus.InProgress ? "In Progress" : request.Status.Value.ToString();
            _db.ActivityLogs.Add(new ActivityLog
            {
                ClientId = ticket.ClientId,
                Type = ActivityType.Ticket,
                Title = $"Ticket {ticket.TicketNumber} marked {statusLabel}",
                Description = ticket.Subject,
                Actor = string.IsNullOrWhiteSpace(request.Actor) ? ticket.AssignedTo : request.Actor.Trim(),
                Timestamp = DateTime.UtcNow
            });
        }

        await _db.SaveChangesAsync();
        return MapTicket(ticket);
    }

    private static TicketDto MapTicket(SupportTicket t)
    {
        return new TicketDto(
            t.Id,
            t.TicketNumber,
            t.Subject,
            t.Description,
            t.Category,
            t.ClientId,
            t.Client.Name,
            t.ProjectId,
            t.Project?.Name,
            t.Priority,
            t.Status,
            t.RequesterName,
            t.AssignedTo,
            t.ResolutionNote,
            t.CreatedAt,
            t.UpdatedAt
        );
    }
}
