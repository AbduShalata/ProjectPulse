using Microsoft.AspNetCore.Mvc;
using ProjectPulse.Api.DTOs;
using ProjectPulse.Api.Models;
using ProjectPulse.Api.Services;

namespace ProjectPulse.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InvoicesController : ControllerBase
{
    private readonly IInvoiceService _invoiceService;

    public InvoicesController(IInvoiceService invoiceService)
    {
        _invoiceService = invoiceService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(List<InvoiceDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<List<InvoiceDto>>> GetInvoices(
        [FromQuery] InvoiceStatus? status = null,
        [FromQuery] string? search = null,
        [FromQuery] int? clientId = null)
    {
        var invoices = await _invoiceService.GetInvoicesAsync(status, search, clientId);
        return Ok(invoices);
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(InvoiceDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<InvoiceDto>> GetInvoiceById(int id)
    {
        var invoice = await _invoiceService.GetInvoiceByIdAsync(id);
        return Ok(invoice);
    }

    [HttpPost]
    [ProducesResponseType(typeof(InvoiceDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<InvoiceDto>> CreateInvoice([FromBody] CreateInvoiceRequest request)
    {
        var created = await _invoiceService.CreateInvoiceAsync(request);
        return CreatedAtAction(nameof(GetInvoiceById), new { id = created.Id }, created);
    }

    [HttpPatch("{id:int}/pay")]
    [ProducesResponseType(typeof(InvoiceDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<InvoiceDto>> MarkAsPaid(int id, [FromBody] InvoiceActionRequest? request = null)
    {
        var updated = await _invoiceService.MarkAsPaidAsync(id, request?.Actor);
        return Ok(updated);
    }

    [HttpPatch("{id:int}/approve")]
    [ProducesResponseType(typeof(InvoiceDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<InvoiceDto>> ApproveInvoice(int id, [FromBody] InvoiceActionRequest? request = null)
    {
        var updated = await _invoiceService.ApproveInvoiceAsync(id, request?.Actor);
        return Ok(updated);
    }
}
