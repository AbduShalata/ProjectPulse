using Microsoft.EntityFrameworkCore;
using ProjectPulse.Api.Data;
using ProjectPulse.Api.DTOs;
using ProjectPulse.Api.Models;

namespace ProjectPulse.Api.Services;

public interface IInvoiceService
{
    Task<List<InvoiceDto>> GetInvoicesAsync(InvoiceStatus? status = null, string? search = null, int? clientId = null);
    Task<InvoiceDto> GetInvoiceByIdAsync(int id);
    Task<InvoiceDto> CreateInvoiceAsync(CreateInvoiceRequest request);
    Task<InvoiceDto> MarkAsPaidAsync(int id, string? actor = null);
    Task<InvoiceDto> ApproveInvoiceAsync(int id, string? actor = null);
}

public class InvoiceService : IInvoiceService
{
    private readonly AppDbContext _db;

    public InvoiceService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<InvoiceDto>> GetInvoicesAsync(InvoiceStatus? status = null, string? search = null, int? clientId = null)
    {
        var query = _db.Invoices
            .AsNoTracking()
            .Include(i => i.Client)
            .Include(i => i.Project)
            .Include(i => i.LineItems)
            .AsQueryable();

        if (clientId.HasValue)
        {
            query = query.Where(i => i.ClientId == clientId.Value);
        }

        if (status.HasValue)
        {
            query = query.Where(i => i.Status == status.Value);
        }

        var invoices = await query
            .OrderByDescending(i => i.IssueDate)
            .ThenByDescending(i => i.Id)
            .ToListAsync();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLowerInvariant();
            invoices = invoices.Where(i =>
                i.InvoiceNumber.ToLowerInvariant().Contains(term) ||
                i.Client.Name.ToLowerInvariant().Contains(term) ||
                (i.Project != null && i.Project.Name.ToLowerInvariant().Contains(term))
            ).ToList();
        }

        return invoices.Select(MapInvoice).ToList();
    }

    public async Task<InvoiceDto> GetInvoiceByIdAsync(int id)
    {
        var invoice = await _db.Invoices
            .AsNoTracking()
            .Include(i => i.Client)
            .Include(i => i.Project)
            .Include(i => i.LineItems)
            .FirstOrDefaultAsync(i => i.Id == id)
            ?? throw new KeyNotFoundException($"Invoice with ID {id} was not found.");

        return MapInvoice(invoice);
    }

    public async Task<InvoiceDto> CreateInvoiceAsync(CreateInvoiceRequest request)
    {
        var client = await _db.Clients.FindAsync(request.ClientId)
            ?? throw new KeyNotFoundException($"Client with ID {request.ClientId} was not found.");

        if (request.ProjectId.HasValue)
        {
            var projectExists = await _db.Projects.AnyAsync(p => p.Id == request.ProjectId.Value);
            if (!projectExists)
            {
                throw new KeyNotFoundException($"Project with ID {request.ProjectId.Value} was not found.");
            }
        }

        if (request.LineItems.Count == 0)
        {
            throw new ArgumentException("An invoice must include at least one line item.");
        }

        var now = DateTime.UtcNow;
        var issueDate = request.IssueDate ?? now;
        var dueDate = request.DueDate ?? issueDate.AddDays(30);
        var nextSequence = (await _db.Invoices.CountAsync()) + 1;
        var invoiceNumber = $"INV-{issueDate.Year}-{nextSequence:D3}";

        // Ensure uniqueness if an invoice number already exists
        while (await _db.Invoices.AnyAsync(i => i.InvoiceNumber == invoiceNumber))
        {
            nextSequence++;
            invoiceNumber = $"INV-{issueDate.Year}-{nextSequence:D3}";
        }

        var lineItems = request.LineItems.Select(item => new InvoiceLineItem
        {
            Description = item.Description.Trim(),
            Quantity = item.Quantity,
            UnitPrice = item.UnitPrice,
            LineTotal = Math.Round(item.Quantity * item.UnitPrice, 2)
        }).ToList();

        var subtotal = lineItems.Sum(l => l.LineTotal);
        var taxAmount = Math.Round(subtotal * request.TaxRate, 2);
        var totalAmount = subtotal + taxAmount;
        var status = dueDate.Date < now.Date ? InvoiceStatus.Overdue : InvoiceStatus.Pending;

        var invoice = new Invoice
        {
            InvoiceNumber = invoiceNumber,
            ClientId = client.Id,
            ProjectId = request.ProjectId,
            IssueDate = issueDate,
            DueDate = dueDate,
            Status = status,
            Subtotal = subtotal,
            TaxRate = request.TaxRate,
            TaxAmount = taxAmount,
            TotalAmount = totalAmount,
            Notes = string.IsNullOrWhiteSpace(request.Notes)
                ? "Net 30 payment terms. Remit via ACH or wire transfer."
                : request.Notes.Trim(),
            IsApprovedByClient = false,
            CreatedAt = now,
            LineItems = lineItems
        };

        _db.Invoices.Add(invoice);
        _db.ActivityLogs.Add(new ActivityLog
        {
            ClientId = client.Id,
            Type = ActivityType.Invoice,
            Title = $"Invoice {invoiceNumber} issued",
            Description = $"${totalAmount:N2} billed to {client.Name}, due {dueDate:MMM dd, yyyy}.",
            Actor = "Operations Desk",
            Timestamp = now
        });

        await _db.SaveChangesAsync();
        return await GetInvoiceByIdAsync(invoice.Id);
    }

    public async Task<InvoiceDto> MarkAsPaidAsync(int id, string? actor = null)
    {
        var invoice = await _db.Invoices
            .Include(i => i.Client)
            .Include(i => i.Project)
            .Include(i => i.LineItems)
            .FirstOrDefaultAsync(i => i.Id == id)
            ?? throw new KeyNotFoundException($"Invoice with ID {id} was not found.");

        if (invoice.Status == InvoiceStatus.Paid)
        {
            return MapInvoice(invoice);
        }

        var now = DateTime.UtcNow;
        invoice.Status = InvoiceStatus.Paid;
        invoice.PaidDate = now;
        if (!invoice.IsApprovedByClient)
        {
            invoice.IsApprovedByClient = true;
            invoice.ApprovedAt = now;
        }

        _db.ActivityLogs.Add(new ActivityLog
        {
            ClientId = invoice.ClientId,
            Type = ActivityType.Invoice,
            Title = $"Invoice {invoice.InvoiceNumber} marked as Paid",
            Description = $"${invoice.TotalAmount:N2} settled for {invoice.Client.Name}.",
            Actor = string.IsNullOrWhiteSpace(actor) ? "Operations Desk" : actor.Trim(),
            Timestamp = now
        });

        await _db.SaveChangesAsync();
        return MapInvoice(invoice);
    }

    public async Task<InvoiceDto> ApproveInvoiceAsync(int id, string? actor = null)
    {
        var invoice = await _db.Invoices
            .Include(i => i.Client)
            .Include(i => i.Project)
            .Include(i => i.LineItems)
            .FirstOrDefaultAsync(i => i.Id == id)
            ?? throw new KeyNotFoundException($"Invoice with ID {id} was not found.");

        if (!invoice.IsApprovedByClient)
        {
            var now = DateTime.UtcNow;
            invoice.IsApprovedByClient = true;
            invoice.ApprovedAt = now;

            _db.ActivityLogs.Add(new ActivityLog
            {
                ClientId = invoice.ClientId,
                Type = ActivityType.Invoice,
                Title = $"Invoice {invoice.InvoiceNumber} approved for payment",
                Description = $"{invoice.Client.Name} approved ${invoice.TotalAmount:N2} statement.",
                Actor = string.IsNullOrWhiteSpace(actor) ? invoice.Client.ContactName : actor.Trim(),
                Timestamp = now
            });

            await _db.SaveChangesAsync();
        }

        return MapInvoice(invoice);
    }

    private static InvoiceDto MapInvoice(Invoice i)
    {
        return new InvoiceDto(
            i.Id,
            i.InvoiceNumber,
            i.ClientId,
            i.Client.Name,
            i.Client.ContactName,
            i.Client.ContactEmail,
            i.Client.BillingAddress,
            i.ProjectId,
            i.Project?.Name,
            i.IssueDate,
            i.DueDate,
            i.PaidDate,
            i.Status,
            i.Subtotal,
            i.TaxRate,
            i.TaxAmount,
            i.TotalAmount,
            i.Notes,
            i.IsApprovedByClient,
            i.ApprovedAt,
            i.LineItems.OrderBy(li => li.Id).Select(li => new InvoiceLineItemDto(
                li.Id,
                li.Description,
                li.Quantity,
                li.UnitPrice,
                li.LineTotal
            )).ToList()
        );
    }
}
