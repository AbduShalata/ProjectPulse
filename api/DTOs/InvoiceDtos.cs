using System.ComponentModel.DataAnnotations;
using ProjectPulse.Api.Models;

namespace ProjectPulse.Api.DTOs;

public record InvoiceLineItemDto(
    int Id,
    string Description,
    decimal Quantity,
    decimal UnitPrice,
    decimal LineTotal
);

public record InvoiceDto(
    int Id,
    string InvoiceNumber,
    int ClientId,
    string ClientName,
    string ClientContactName,
    string ClientContactEmail,
    string ClientBillingAddress,
    int? ProjectId,
    string? ProjectName,
    DateTime IssueDate,
    DateTime DueDate,
    DateTime? PaidDate,
    InvoiceStatus Status,
    decimal Subtotal,
    decimal TaxRate,
    decimal TaxAmount,
    decimal TotalAmount,
    string Notes,
    bool IsApprovedByClient,
    DateTime? ApprovedAt,
    List<InvoiceLineItemDto> LineItems
);

public record CreateInvoiceLineItemRequest(
    [Required, MaxLength(200)] string Description,
    [Range(0.01, 10000)] decimal Quantity,
    [Range(0.01, 1000000)] decimal UnitPrice
);

public record CreateInvoiceRequest(
    [Required] int ClientId,
    int? ProjectId,
    DateTime? IssueDate,
    DateTime? DueDate,
    [Range(0, 0.5)] decimal TaxRate,
    [MaxLength(500)] string? Notes,
    [Required, MinLength(1)] List<CreateInvoiceLineItemRequest> LineItems
);

public record InvoiceActionRequest(
    string? Actor
);
