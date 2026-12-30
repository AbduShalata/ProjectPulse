using Microsoft.EntityFrameworkCore;
using ProjectPulse.Api.Data;
using ProjectPulse.Api.DTOs;
using ProjectPulse.Api.Models;

namespace ProjectPulse.Api.Services;

public interface IClientService
{
    Task<List<ClientDto>> GetClientsAsync();
}

public class ClientService : IClientService
{
    private readonly AppDbContext _db;

    public ClientService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<ClientDto>> GetClientsAsync()
    {
        var clients = await _db.Clients
            .AsNoTracking()
            .AsSplitQuery()
            .Include(c => c.Projects)
            .Include(c => c.Invoices)
            .Include(c => c.SupportTickets)
            .OrderBy(c => c.Name)
            .ToListAsync();

        return clients.Select(c => new ClientDto(
            c.Id,
            c.Name,
            c.Industry,
            c.ContactName,
            c.ContactEmail,
            c.BillingAddress,
            c.Projects.Count(p => p.Status != ProjectStatus.Completed),
            c.Invoices.Sum(i => i.TotalAmount),
            c.SupportTickets.Count(t => t.Status != TicketStatus.Resolved)
        )).ToList();
    }
}
