using Microsoft.EntityFrameworkCore;
using ProjectPulse.Api.Models;

namespace ProjectPulse.Api.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        await db.Database.EnsureCreatedAsync();

        if (await db.Clients.AnyAsync())
        {
            return;
        }

        var now = DateTime.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
        var year = now.Year;

        // 1. Seed 5 realistic B2B clients
        var meridian = new Client
        {
            Name = "Meridian Health Group",
            Industry = "Healthcare Operations",
            ContactName = "Claire Bennett",
            ContactEmail = "c.bennett@meridianhealth.example",
            BillingAddress = "420 Market Street, Suite 900, San Francisco, CA 94105",
            CreatedAt = now.AddMonths(-8)
        };

        var northstar = new Client
        {
            Name = "Northstar Logistics",
            Industry = "Supply Chain & Freight",
            ContactName = "David Morales",
            ContactEmail = "dmorales@northstarlogistics.example",
            BillingAddress = "1850 West Loop South, Suite 400, Houston, TX 77027",
            CreatedAt = now.AddMonths(-7)
        };

        var veridian = new Client
        {
            Name = "Veridian Energy Partners",
            Industry = "Clean Energy & Grid",
            ContactName = "Hannah Lindstrom",
            ContactEmail = "hannah@veridianenergy.example",
            BillingAddress = "75 State Street, Floor 12, Boston, MA 02109",
            CreatedAt = now.AddMonths(-6)
        };

        var harborline = new Client
        {
            Name = "Harborline Financial",
            Industry = "Wealth Advisory",
            ContactName = "Marcus Okafor",
            ContactEmail = "m.okafor@harborlinefin.example",
            BillingAddress = "200 West Madison Street, Suite 1800, Chicago, IL 60606",
            CreatedAt = now.AddMonths(-5)
        };

        var cobalt = new Client
        {
            Name = "Cobalt Retail Systems",
            Industry = "Omnichannel Commerce",
            ContactName = "Sophia Takahashi",
            ContactEmail = "sophia@cobaltretail.example",
            BillingAddress = "1100 Dexter Avenue N, Suite 350, Seattle, WA 98109",
            CreatedAt = now.AddMonths(-4)
        };

        db.Clients.AddRange(meridian, northstar, veridian, harborline, cobalt);
        await db.SaveChangesAsync();

        // 2. Seed 7 projects with realistic milestones
        var projects = new List<Project>
        {
            new()
            {
                Code = "PRJ-101",
                Name = "Patient Intake Portal Redesign",
                Description = "Modernizing multi-clinic digital onboarding, automated insurance verification, and HIPAA-aligned consent workflows.",
                ClientId = meridian.Id,
                AssignedOwner = "Elena Vance",
                OwnerRole = "Principal Delivery Lead",
                Status = ProjectStatus.InProgress,
                Budget = 68000m,
                StartDate = now.AddDays(-65),
                DueDate = now.AddDays(24),
                CreatedAt = now.AddDays(-65),
                UpdatedAt = now.AddHours(-5),
                Milestones = new List<Milestone>
                {
                    new() { Title = "Discovery & Clinical Workflow Audit", Description = "Stakeholder interviews across 4 regional clinics and accessibility baseline.", DueDate = now.AddDays(-48), Status = MilestoneStatus.Completed, IsCompleted = true, RequiresApproval = true, ApprovedBy = "Claire Bennett", ApprovedAt = now.AddDays(-47), SortOrder = 1 },
                    new() { Title = "Design System & Intake Form Prototypes", Description = "Interactive Figma prototypes covering mobile check-in and document upload.", DueDate = now.AddDays(-28), Status = MilestoneStatus.Completed, IsCompleted = true, RequiresApproval = true, ApprovedBy = "Claire Bennett", ApprovedAt = now.AddDays(-27), SortOrder = 2 },
                    new() { Title = "EHR API Integration & Staging Build", Description = "Bi-directional patient record sync with sandbox verification.", DueDate = now.AddDays(-4), Status = MilestoneStatus.AwaitingApproval, IsCompleted = false, RequiresApproval = true, SortOrder = 3 },
                    new() { Title = "Security Pen-Test & Production Rollout", Description = "Final security sign-off and phased clinic deployment.", DueDate = now.AddDays(22), Status = MilestoneStatus.InProgress, IsCompleted = false, RequiresApproval = true, SortOrder = 4 }
                }
            },
            new()
            {
                Code = "PRJ-102",
                Name = "Fleet Telemetry & Dispatch Hub",
                Description = "Real-time regional shipment tracking, carrier SLA alerts, and automated route exception notifications.",
                ClientId = northstar.Id,
                AssignedOwner = "Liam Carter",
                OwnerRole = "Solutions Architect",
                Status = ProjectStatus.InReview,
                Budget = 54000m,
                StartDate = now.AddDays(-82),
                DueDate = now.AddDays(8),
                CreatedAt = now.AddDays(-82),
                UpdatedAt = now.AddHours(-11),
                Milestones = new List<Milestone>
                {
                    new() { Title = "Telemetry Ingestion Pipeline", Description = "GPS stream parser and geofence event processor.", DueDate = now.AddDays(-55), Status = MilestoneStatus.Completed, IsCompleted = true, RequiresApproval = false, SortOrder = 1 },
                    new() { Title = "Live Dispatch Console UI", Description = "Interactive carrier map, SLA status badges, and exception queue.", DueDate = now.AddDays(-24), Status = MilestoneStatus.Completed, IsCompleted = true, RequiresApproval = true, ApprovedBy = "David Morales", ApprovedAt = now.AddDays(-23), SortOrder = 2 },
                    new() { Title = "User Acceptance Testing Sign-Off", Description = "Operations team validation across 150 active freight lanes.", DueDate = now.AddDays(2), Status = MilestoneStatus.AwaitingApproval, IsCompleted = false, RequiresApproval = true, SortOrder = 3 },
                    new() { Title = "Operator Training & Go-Live Handoff", Description = "Runbooks, monitoring dashboards, and shift lead onboarding.", DueDate = now.AddDays(8), Status = MilestoneStatus.Pending, IsCompleted = false, RequiresApproval = false, SortOrder = 4 }
                }
            },
            new()
            {
                Code = "PRJ-103",
                Name = "Grid Performance Analytics Suite",
                Description = "Executive reporting dashboard tracking solar asset output, battery storage utilization, and tariff forecasts.",
                ClientId = veridian.Id,
                AssignedOwner = "Priya Nair",
                OwnerRole = "Analytics Lead",
                Status = ProjectStatus.InProgress,
                Budget = 46500m,
                StartDate = now.AddDays(-40),
                DueDate = now.AddDays(38),
                CreatedAt = now.AddDays(-40),
                UpdatedAt = now.AddDays(-1),
                Milestones = new List<Milestone>
                {
                    new() { Title = "Data Warehouse Schema & KPI Definitions", Description = "Unified semantic model for inverter feeds and regional tariffs.", DueDate = now.AddDays(-22), Status = MilestoneStatus.Completed, IsCompleted = true, RequiresApproval = true, ApprovedBy = "Hannah Lindstrom", ApprovedAt = now.AddDays(-20), SortOrder = 1 },
                    new() { Title = "Automated Daily Aggregation Jobs", Description = "Scheduled ingestion pipelines with anomaly alerts.", DueDate = now.AddDays(-6), Status = MilestoneStatus.Completed, IsCompleted = true, RequiresApproval = false, SortOrder = 2 },
                    new() { Title = "Executive Dashboard & Export Engine", Description = "Interactive trend visualizations and scheduled PDF board reports.", DueDate = now.AddDays(14), Status = MilestoneStatus.InProgress, IsCompleted = false, RequiresApproval = true, SortOrder = 3 },
                    new() { Title = "Regional Asset Rollout & QA", Description = "Multi-region validation across 18 utility installations.", DueDate = now.AddDays(36), Status = MilestoneStatus.Pending, IsCompleted = false, RequiresApproval = true, SortOrder = 4 }
                }
            },
            new()
            {
                Code = "PRJ-104",
                Name = "Client Onboarding & KYC Automation",
                Description = "Streamlined digital onboarding experience with automated identity checks, document vault, and compliance audit trails.",
                ClientId = harborline.Id,
                AssignedOwner = "Noah Brooks",
                OwnerRole = "Technical Project Manager",
                Status = ProjectStatus.InReview,
                Budget = 72000m,
                StartDate = now.AddDays(-95),
                DueDate = now.AddDays(5),
                CreatedAt = now.AddDays(-95),
                UpdatedAt = now.AddHours(-18),
                Milestones = new List<Milestone>
                {
                    new() { Title = "Compliance Rules Engine", Description = "Configurable risk scoring and jurisdiction verification rules.", DueDate = now.AddDays(-62), Status = MilestoneStatus.Completed, IsCompleted = true, RequiresApproval = true, ApprovedBy = "Marcus Okafor", ApprovedAt = now.AddDays(-60), SortOrder = 1 },
                    new() { Title = "Document Vault & E-Signature Flow", Description = "Encrypted client document upload with tamper-evident timestamps.", DueDate = now.AddDays(-35), Status = MilestoneStatus.Completed, IsCompleted = true, RequiresApproval = true, ApprovedBy = "Marcus Okafor", ApprovedAt = now.AddDays(-33), SortOrder = 2 },
                    new() { Title = "Compliance Officer Audit Review", Description = "End-to-end compliance sign-off on audit logs and retention policy.", DueDate = now.AddDays(1), Status = MilestoneStatus.AwaitingApproval, IsCompleted = false, RequiresApproval = true, SortOrder = 3 }
                }
            },
            new()
            {
                Code = "PRJ-105",
                Name = "Omnichannel Checkout Optimization",
                Description = "Re-architecting unified cart state, split-tender payments, and real-time store inventory reservations.",
                ClientId = cobalt.Id,
                AssignedOwner = "Maya Lin",
                OwnerRole = "Lead Frontend Architect",
                Status = ProjectStatus.InProgress,
                Budget = 59000m,
                StartDate = now.AddDays(-30),
                DueDate = now.AddDays(45),
                CreatedAt = now.AddDays(-30),
                UpdatedAt = now.AddDays(-1),
                Milestones = new List<Milestone>
                {
                    new() { Title = "Checkout Funnel Diagnostics", Description = "Latency profiling and drop-off analysis across mobile & web.", DueDate = now.AddDays(-16), Status = MilestoneStatus.Completed, IsCompleted = true, RequiresApproval = false, SortOrder = 1 },
                    new() { Title = "Unified Payment Gateway Abstraction", Description = "Tokenized card, ACH, and digital wallet integration.", DueDate = now.AddDays(6), Status = MilestoneStatus.InProgress, IsCompleted = false, RequiresApproval = true, SortOrder = 2 },
                    new() { Title = "Store Inventory Reservation Sync", Description = "Real-time stock hold for buy-online-pickup-in-store orders.", DueDate = now.AddDays(26), Status = MilestoneStatus.Pending, IsCompleted = false, RequiresApproval = false, SortOrder = 3 },
                    new() { Title = "Load Testing & Peak Traffic Cutover", Description = "Simulated 5x peak volume validation and gradual rollout.", DueDate = now.AddDays(44), Status = MilestoneStatus.Pending, IsCompleted = false, RequiresApproval = true, SortOrder = 4 }
                }
            },
            new()
            {
                Code = "PRJ-106",
                Name = "Clinic Billing Reconciliation Sync",
                Description = "Automated nightly clearinghouse reconciliation and exception reporting for multi-location finance teams.",
                ClientId = meridian.Id,
                AssignedOwner = "Elena Vance",
                OwnerRole = "Principal Delivery Lead",
                Status = ProjectStatus.Completed,
                Budget = 38000m,
                StartDate = now.AddDays(-135),
                DueDate = now.AddDays(-18),
                CreatedAt = now.AddDays(-135),
                UpdatedAt = now.AddDays(-18),
                Milestones = new List<Milestone>
                {
                    new() { Title = "Clearinghouse File Parser", Description = "Automated EDI 835 parsing and validation rules.", DueDate = now.AddDays(-98), Status = MilestoneStatus.Completed, IsCompleted = true, RequiresApproval = false, SortOrder = 1 },
                    new() { Title = "Variance Exception Workbench", Description = "Finance review queue for unmatched claims and adjustments.", DueDate = now.AddDays(-52), Status = MilestoneStatus.Completed, IsCompleted = true, RequiresApproval = true, ApprovedBy = "Claire Bennett", ApprovedAt = now.AddDays(-50), SortOrder = 2 },
                    new() { Title = "Production Cutover & Audit Sign-Off", Description = "Full cutover with zero reconciliation discrepancies.", DueDate = now.AddDays(-18), Status = MilestoneStatus.Completed, IsCompleted = true, RequiresApproval = true, ApprovedBy = "Claire Bennett", ApprovedAt = now.AddDays(-18), SortOrder = 3 }
                }
            },
            new()
            {
                Code = "PRJ-107",
                Name = "Carrier SLA Reporting Portal",
                Description = "Self-service partner scorecards measuring on-time delivery, detention hours, and quarterly freight benchmarks.",
                ClientId = northstar.Id,
                AssignedOwner = "Liam Carter",
                OwnerRole = "Solutions Architect",
                Status = ProjectStatus.Completed,
                Budget = 31500m,
                StartDate = now.AddDays(-150),
                DueDate = now.AddDays(-32),
                CreatedAt = now.AddDays(-150),
                UpdatedAt = now.AddDays(-32),
                Milestones = new List<Milestone>
                {
                    new() { Title = "Scorecard Metric Specification", Description = "Weighted SLA formula approved by logistics leadership.", DueDate = now.AddDays(-115), Status = MilestoneStatus.Completed, IsCompleted = true, RequiresApproval = true, ApprovedBy = "David Morales", ApprovedAt = now.AddDays(-114), SortOrder = 1 },
                    new() { Title = "Automated Quarterly PDF Reports", Description = "Scheduled carrier performance packets and portal access.", DueDate = now.AddDays(-64), Status = MilestoneStatus.Completed, IsCompleted = true, RequiresApproval = false, SortOrder = 2 },
                    new() { Title = "Final Delivery & Documentation", Description = "Handover complete with full admin documentation.", DueDate = now.AddDays(-32), Status = MilestoneStatus.Completed, IsCompleted = true, RequiresApproval = true, ApprovedBy = "David Morales", ApprovedAt = now.AddDays(-32), SortOrder = 3 }
                }
            }
        };

        db.Projects.AddRange(projects);
        await db.SaveChangesAsync();

        var prj1 = projects[0]; // Meridian - Patient Intake
        var prj2 = projects[1]; // Northstar - Fleet Telemetry
        var prj3 = projects[2]; // Veridian - Grid Analytics
        var prj4 = projects[3]; // Harborline - KYC Automation
        var prj5 = projects[4]; // Cobalt - Checkout Optimization
        var prj6 = projects[5]; // Meridian - Billing Sync
        var prj7 = projects[6]; // Northstar - Carrier SLA

        // 3. Seed 10 realistic invoices distributed over the last 6 months for rich trend charts
        Invoice CreateInvoice(
            string number,
            Client client,
            Project? project,
            DateTime issueDate,
            DateTime dueDate,
            DateTime? paidDate,
            InvoiceStatus status,
            bool approved,
            string notes,
            params (string Desc, decimal Qty, decimal Price)[] items)
        {
            var lineItems = items.Select(i => new InvoiceLineItem
            {
                Description = i.Desc,
                Quantity = i.Qty,
                UnitPrice = i.Price,
                LineTotal = Math.Round(i.Qty * i.Price, 2)
            }).ToList();

            var subtotal = lineItems.Sum(l => l.LineTotal);
            const decimal taxRate = 0.00m;
            var taxAmount = Math.Round(subtotal * taxRate, 2);

            return new Invoice
            {
                InvoiceNumber = number,
                ClientId = client.Id,
                ProjectId = project?.Id,
                IssueDate = issueDate,
                DueDate = dueDate,
                PaidDate = paidDate,
                Status = status,
                Subtotal = subtotal,
                TaxRate = taxRate,
                TaxAmount = taxAmount,
                TotalAmount = subtotal + taxAmount,
                Notes = notes,
                IsApprovedByClient = approved,
                ApprovedAt = approved ? (paidDate ?? issueDate.AddDays(3)) : null,
                CreatedAt = issueDate,
                LineItems = lineItems
            };
        }

        var invoices = new List<Invoice>
        {
            // 5 months ago
            CreateInvoice($"INV-{year}-001", northstar, prj7,
                monthStart.AddMonths(-5).AddDays(4), monthStart.AddMonths(-4).AddDays(4), monthStart.AddMonths(-5).AddDays(19),
                InvoiceStatus.Paid, true, "Net 30 — ACH payment received.",
                ("Carrier SLA Discovery & Metric Architecture", 1, 12500m),
                ("Partner Portal Wireframes & Technical Spec", 1, 6000m)),

            // 4 months ago
            CreateInvoice($"INV-{year}-002", meridian, prj6,
                monthStart.AddMonths(-4).AddDays(6), monthStart.AddMonths(-3).AddDays(6), monthStart.AddMonths(-4).AddDays(22),
                InvoiceStatus.Paid, true, "Net 30 — Phase 1 & 2 milestone billing.",
                ("EDI 835 Clearinghouse Parser Engineering", 1, 16000m),
                ("Automated Validation Suite & Staging Setup", 1, 6000m)),

            // 3 months ago
            CreateInvoice($"INV-{year}-003", harborline, prj4,
                monthStart.AddMonths(-3).AddDays(3), monthStart.AddMonths(-2).AddDays(3), monthStart.AddMonths(-3).AddDays(18),
                InvoiceStatus.Paid, true, "Net 30 — Compliance engine delivery.",
                ("KYC Rules Engine & Risk Scoring API", 1, 21000m),
                ("Regulatory Audit Trail Architecture", 1, 7500m)),

            // 2 months ago (two paid invoices)
            CreateInvoice($"INV-{year}-004", northstar, prj7,
                monthStart.AddMonths(-2).AddDays(5), monthStart.AddMonths(-1).AddDays(5), monthStart.AddMonths(-2).AddDays(16),
                InvoiceStatus.Paid, true, "Final delivery invoice — Carrier SLA Portal.",
                ("Automated PDF Reporting Pipeline", 1, 9000m),
                ("Production Deployment & Handover", 1, 4000m)),

            CreateInvoice($"INV-{year}-005", meridian, prj1,
                monthStart.AddMonths(-2).AddDays(12), monthStart.AddMonths(-1).AddDays(12), monthStart.AddMonths(-2).AddDays(25),
                InvoiceStatus.Paid, true, "Patient Intake Portal — Discovery & UX Sign-Off.",
                ("Clinical Workflow Audit (4 Locations)", 1, 11500m),
                ("Interactive Design System & Prototypes", 1, 10500m)),

            // 1 month ago (two paid invoices)
            CreateInvoice($"INV-{year}-006", veridian, prj3,
                monthStart.AddMonths(-1).AddDays(4), monthStart.AddDays(4), monthStart.AddMonths(-1).AddDays(19),
                InvoiceStatus.Paid, true, "Grid Performance Analytics — Data Foundation.",
                ("Semantic Data Model & KPI Specification", 1, 14500m),
                ("Automated Daily Telemetry Ingestion", 1, 9500m)),

            CreateInvoice($"INV-{year}-007", meridian, prj6,
                monthStart.AddMonths(-1).AddDays(10), monthStart.AddDays(10), monthStart.AddMonths(-1).AddDays(24),
                InvoiceStatus.Paid, true, "Final production sign-off — Billing Reconciliation.",
                ("Variance Exception Workbench", 1, 11000m),
                ("Production Cutover & Support Transition", 1, 5000m)),

            // Current month — Paid (so Revenue This Month is rich!)
            CreateInvoice($"INV-{year}-008", harborline, prj4,
                monthStart.AddDays(1), monthStart.AddDays(31), monthStart.AddDays(Math.Min(11, Math.Max(2, now.Day - 2))),
                InvoiceStatus.Paid, true, "Document Vault & E-Signature Milestone.",
                ("Encrypted Document Vault Implementation", 1, 18500m),
                ("E-Signature Webhook & Audit Verification", 1, 9500m)),

            CreateInvoice($"INV-{year}-009", cobalt, prj5,
                monthStart.AddDays(2), monthStart.AddDays(32), monthStart.AddDays(Math.Min(14, Math.Max(2, now.Day - 1))),
                InvoiceStatus.Paid, true, "Omnichannel Checkout — Sprint 1 & Architecture.",
                ("Checkout Funnel Diagnostics & Profiling", 1, 9500m),
                ("Unified Cart & Payment Gateway Architecture", 1, 11500m)),

            // Current month — Pending (awaiting client approval!)
            CreateInvoice($"INV-{year}-010", meridian, prj1,
                now.AddDays(-5), now.AddDays(25), null,
                InvoiceStatus.Pending, false, "Net 30 — EHR API Integration & Staging Build.",
                ("Bi-Directional EHR Sync Services", 1, 14000m),
                ("Staging Environment & Automated QA Suite", 1, 6500m)),

            // Overdue invoice
            CreateInvoice($"INV-{year}-011", northstar, prj2,
                now.AddDays(-42), now.AddDays(-12), null,
                InvoiceStatus.Overdue, false, "Payment reminder sent. Net 30 terms exceeded.",
                ("Live Dispatch Console Frontend Delivery", 1, 13500m),
                ("Geofence Alerting & Carrier SLA Rules", 1, 5500m))
        };

        db.Invoices.AddRange(invoices);
        await db.SaveChangesAsync();

        // 4. Seed 6 realistic support tickets
        var tickets = new List<SupportTicket>
        {
            new()
            {
                TicketNumber = "SUP-201",
                Subject = "SSO role mapping for new regional clinic managers",
                Description = "Three newly onboarded clinic managers at Meridian West are receiving read-only portal access instead of reviewer permissions after SAML sign-in.",
                Category = "Access & Security",
                ClientId = meridian.Id,
                ProjectId = prj1.Id,
                Priority = TicketPriority.High,
                Status = TicketStatus.Open,
                RequesterName = "Claire Bennett",
                AssignedTo = "Elena Vance",
                CreatedAt = now.AddHours(-6),
                UpdatedAt = now.AddHours(-3)
            },
            new()
            {
                TicketNumber = "SUP-202",
                Subject = "Carrier webhook latency spike during morning dispatch window",
                Description = "Between 07:30 and 08:15 CST, telemetry updates from two Midwest freight carriers experienced a 90-second delay in the dispatch queue.",
                Category = "Technical",
                ClientId = northstar.Id,
                ProjectId = prj2.Id,
                Priority = TicketPriority.High,
                Status = TicketStatus.InProgress,
                RequesterName = "David Morales",
                AssignedTo = "Liam Carter",
                CreatedAt = now.AddDays(-1).AddHours(-4),
                UpdatedAt = now.AddHours(-2)
            },
            new()
            {
                TicketNumber = "SUP-203",
                Subject = "Add CSV export option for weekly battery storage metrics",
                Description = "Our operations analysts need a one-click CSV export alongside the scheduled board PDF report for internal tariff modeling.",
                Category = "Feature Request",
                ClientId = veridian.Id,
                ProjectId = prj3.Id,
                Priority = TicketPriority.Medium,
                Status = TicketStatus.Open,
                RequesterName = "Hannah Lindstrom",
                AssignedTo = "Priya Nair",
                CreatedAt = now.AddDays(-2),
                UpdatedAt = now.AddDays(-1)
            },
            new()
            {
                TicketNumber = "SUP-204",
                Subject = "Update purchase order reference on Q4 invoice statements",
                Description = "Finance updated our annual PO number to PO-88412; please reflect this reference on upcoming milestone statements.",
                Category = "Billing",
                ClientId = harborline.Id,
                ProjectId = prj4.Id,
                Priority = TicketPriority.Low,
                Status = TicketStatus.InProgress,
                RequesterName = "Marcus Okafor",
                AssignedTo = "Operations Desk",
                CreatedAt = now.AddDays(-3),
                UpdatedAt = now.AddDays(-1)
            },
            new()
            {
                TicketNumber = "SUP-205",
                Subject = "Apple Pay sandbox certificate renewal for staging checkout",
                Description = "The staging merchant identity certificate expires next Friday and needs rotation before UAT sign-off.",
                Category = "Technical",
                ClientId = cobalt.Id,
                ProjectId = prj5.Id,
                Priority = TicketPriority.Medium,
                Status = TicketStatus.Open,
                RequesterName = "Sophia Takahashi",
                AssignedTo = "Maya Lin",
                CreatedAt = now.AddDays(-2).AddHours(-8),
                UpdatedAt = now.AddDays(-2)
            },
            new()
            {
                TicketNumber = "SUP-206",
                Subject = "Verify nightly EDI 835 batch notification recipients",
                Description = "Confirm that the updated finance distribution alias receives automated reconciliation summaries at 06:00 UTC.",
                Category = "Technical",
                ClientId = meridian.Id,
                ProjectId = prj6.Id,
                Priority = TicketPriority.Low,
                Status = TicketStatus.Resolved,
                RequesterName = "Claire Bennett",
                AssignedTo = "Elena Vance",
                ResolutionNote = "Verified SMTP delivery logs and confirmed receipt with Meridian Finance team.",
                CreatedAt = now.AddDays(-6),
                UpdatedAt = now.AddDays(-4)
            }
        };

        db.SupportTickets.AddRange(tickets);

        // 5. Seed Recent Activity feed
        var activities = new List<ActivityLog>
        {
            new()
            {
                ClientId = meridian.Id,
                Type = ActivityType.Milestone,
                Title = "Milestone submitted for client approval",
                Description = "EHR API Integration & Staging Build on Patient Intake Portal Redesign is ready for review.",
                Actor = "Elena Vance",
                Timestamp = now.AddHours(-3)
            },
            new()
            {
                ClientId = meridian.Id,
                Type = ActivityType.Ticket,
                Title = "High-priority support ticket opened",
                Description = "SUP-201: SSO role mapping for new regional clinic managers.",
                Actor = "Claire Bennett",
                Timestamp = now.AddHours(-6)
            },
            new()
            {
                ClientId = cobalt.Id,
                Type = ActivityType.Invoice,
                Title = $"Invoice INV-{year}-009 marked as Paid",
                Description = "$21,000.00 settled for Omnichannel Checkout Optimization.",
                Actor = "Operations Desk",
                Timestamp = now.AddHours(-14)
            },
            new()
            {
                ClientId = northstar.Id,
                Type = ActivityType.Project,
                Title = "Project moved to In Review",
                Description = "Fleet Telemetry & Dispatch Hub entered User Acceptance Testing.",
                Actor = "Liam Carter",
                Timestamp = now.AddDays(-1).AddHours(-2)
            },
            new()
            {
                ClientId = harborline.Id,
                Type = ActivityType.Invoice,
                Title = $"Invoice INV-{year}-008 paid via ACH",
                Description = "$28,000.00 received from Harborline Financial.",
                Actor = "Marcus Okafor",
                Timestamp = now.AddDays(-2)
            },
            new()
            {
                ClientId = veridian.Id,
                Type = ActivityType.Milestone,
                Title = "Milestone completed",
                Description = "Automated Daily Aggregation Jobs completed on Grid Performance Analytics Suite.",
                Actor = "Priya Nair",
                Timestamp = now.AddDays(-3)
            },
            new()
            {
                ClientId = meridian.Id,
                Type = ActivityType.Invoice,
                Title = $"Invoice INV-{year}-010 issued",
                Description = "$20,500.00 statement sent to Meridian Health Group (Net 30).",
                Actor = "Operations Desk",
                Timestamp = now.AddDays(-5)
            },
            new()
            {
                ClientId = meridian.Id,
                Type = ActivityType.Ticket,
                Title = "Support ticket SUP-206 resolved",
                Description = "Confirmed nightly EDI 835 batch alerts for Meridian Finance.",
                Actor = "Elena Vance",
                Timestamp = now.AddDays(-4)
            }
        };

        db.ActivityLogs.AddRange(activities);
        await db.SaveChangesAsync();
    }
}
