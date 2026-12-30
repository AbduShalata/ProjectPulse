# ProjectPulse — Client Portal & Operations Dashboard

A clean, full-stack B2B SaaS application built for service businesses and digital agencies to manage client engagements, milestone approvals, billing statements, and support requests from a single workspace.

Designed to run locally in under two minutes with **zero external database setup** (SQLite auto-creates and seeds realistic demo data on startup) and an **instant Demo Mode role switcher** so reviewers can explore both agency and client perspectives without a login wall.

---

## Key Features

- **Executive Overview Dashboard**
  - Real-time KPI summary cards: Active Projects, Monthly Revenue (with MoM trend), Pending Approvals, and Open Support Tickets.
  - Interactive 6-month **Revenue Trend** and **Milestone Delivery Velocity** charts built with Recharts.
  - Live chronological **Recent Activity** audit feed updated automatically whenever projects, milestones, invoices, or tickets change.
  - Active Delivery Snapshot with click-through access to project details.
- **Projects & Milestones Board**
  - Toggleable table and card layouts with status filters (`All`, `In Progress`, `In Review`, `Completed`) and real-time search.
  - Slide-over **Project Details Drawer** with status transitions, delivery progress bar, assigned owner metadata, milestone creation, and one-click deliverable approval.
- **Client Invoices & Approvals**
  - Financial summary strip (`Paid`, `Pending`, `Overdue`) with filter pills and search.
  - Multi-line **Create Invoice** modal with live subtotal/tax calculation.
  - One-click **Mark as Paid** (Admin View) and **Approve Invoice** (Client View) workflows.
  - Clean, print-ready **Invoice Preview Modal** with dedicated `@media print` styling for saving crisp PDFs.
- **Support & Requests Tracker**
  - Filterable ticket queue by status (`Open`, `In Progress`, `Resolved`) and priority (`Low`, `Medium`, `High`).
  - Inline status transitions, new request submission, and a slide-over detail drawer with resolution notes.
- **Instant Demo Mode (Admin View vs. Client View)**
  - **Admin View:** Full agency operations across all 5 client accounts — create projects, add milestones, toggle project status, issue invoices, mark statements paid, and triage all tickets.
  - **Client View:** Scoped client portal for any selected client account (defaults to *Meridian Health Group*) — inspect active projects, approve milestones awaiting sign-off, review/approve/print invoices, and submit new support requests.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend (`/api`)** | ASP.NET Core 8 Web API, C#, Entity Framework Core 8, SQLite, Swashbuckle (Swagger/OpenAPI) |
| **Frontend (`/web`)** | React 18, TypeScript, Vite, Recharts, Lucide Icons, Modern Design-System CSS |
| **Architecture** | Layered API (`Models`, `DTOs`, `Data`, `Services`, `Controllers`, `Middleware`), global ProblemDetails error handling, RESTful JSON API |

---

## Screenshots

> Add screenshots of your local run here before publishing to your portfolio:

| Executive Overview (Admin View) | Projects & Milestone Drawer |
| --- | --- |
| `![Executive Overview](docs/screenshots/overview.png)` | `![Projects Drawer](docs/screenshots/projects-drawer.png)` |

| Invoices & Printable Statement | Client Portal View |
| --- | --- |
| `![Invoices Screen](docs/screenshots/invoices.png)` | `![Client View](docs/screenshots/client-view.png)` |

---

## Project Structure

```text
projectpulse/
├── api/                         # ASP.NET Core 8 Web API
│   ├── Controllers/             # REST endpoints (Dashboard, Clients, Projects, Invoices, Tickets)
│   ├── Data/                    # AppDbContext & idempotent DbSeeder
│   ├── DTOs/                    # Request & response records
│   ├── Middleware/              # Global RFC 7807 ProblemDetails exception handler
│   ├── Models/                  # EF Core domain entities & enums
│   ├── Services/                # Business logic layer
│   ├── Program.cs               # DI, SQLite setup, CORS, Swagger, auto-seeding
│   └── appsettings.json         # Connection string & CORS configuration
├── web/                         # React 18 + TypeScript + Vite SPA
│   ├── public/                  # Favicon & static assets
│   ├── src/
│   │   ├── api/                 # Typed REST client
│   │   ├── components/          # Sidebar, TopBar, Drawers, Modals, Badges
│   │   ├── pages/               # Overview, Projects, Invoices, Support
│   │   ├── styles/              # Design tokens, responsive layout, @media print CSS
│   │   ├── types/               # TypeScript domain interfaces
│   │   └── utils/               # Currency, date, and label formatters
│   └── vite.config.ts           # Dev server & /api proxy to http://localhost:5050
├── .gitignore
└── README.md
```

---

## Running Locally

### Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org/) (v20 or v22 recommended)

### 1. Start the Backend API (`/api`)

```bash
cd api
dotnet restore
dotnet run
```

On startup, the API automatically creates `projectpulse.db` (SQLite) and seeds 5 clients, 7 projects with milestones, 11 invoices across the last 6 months, 6 support tickets, and recent activity logs.

- **API Base URL:** `http://localhost:5050`
- **Swagger UI:** `http://localhost:5050/swagger`
- **Health Check:** `http://localhost:5050/api/health`

### 2. Start the Frontend (`/web`)

In a second terminal:

```bash
cd web
npm install
npm run dev
```

- **App URL:** `http://localhost:5173`

Vite is preconfigured to proxy `/api/*` requests directly to `http://localhost:5050`, so no extra environment variables are required for local development.

> **Resetting Demo Data:** Stop the API, delete `api/projectpulse.db`, and run `dotnet run` again to regenerate a fresh seeded database.

---

## Switching from SQLite to SQL Server

ProjectPulse ships with SQLite so anyone can run it out of the box. To switch to Microsoft SQL Server for production or enterprise deployments:

1. **Swap the EF Core provider package** in `api/`:
   ```bash
   dotnet remove package Microsoft.EntityFrameworkCore.Sqlite
   dotnet add package Microsoft.EntityFrameworkCore.SqlServer --version 8.0.11
   ```
2. **Update `api/appsettings.json`** with your SQL Server connection string:
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Server=localhost,1433;Database=ProjectPulseDb;User Id=sa;Password=YourStrongPassword!;TrustServerCertificate=True;"
     }
   }
   ```
3. **Update `api/Program.cs`** to call `UseSqlServer`:
   ```csharp
   builder.Services.AddDbContext<AppDbContext>(options =>
       options.UseSqlServer(connectionString));
   ```
4. **(Optional) Use EF Core Migrations** for schema versioning:
   ```bash
   dotnet ef migrations add InitialCreate
   dotnet ef database update
   ```

---

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/dashboard?clientId=` | Executive or client-scoped KPIs, 6-month trends, activity feed |
| `GET` | `/api/clients` | Client directory with project, billing, and ticket totals |
| `GET` | `/api/projects?status=&search=&clientId=` | Filtered projects list with milestone progress |
| `GET` | `/api/projects/{id}` | Detailed project view with ordered milestones |
| `POST` | `/api/projects` | Create a new project with starter milestones |
| `PATCH` | `/api/projects/{id}/status` | Transition project status (`InProgress`, `InReview`, `Completed`) |
| `POST` | `/api/projects/{id}/milestones` | Add a milestone to a project |
| `PATCH` | `/api/projects/{projectId}/milestones/{milestoneId}` | Toggle completion, request approval, or approve milestone |
| `GET` | `/api/invoices?status=&search=&clientId=` | Filtered invoices with line items |
| `POST` | `/api/invoices` | Issue a new itemized invoice |
| `PATCH` | `/api/invoices/{id}/pay` | Mark an invoice as paid |
| `PATCH` | `/api/invoices/{id}/approve` | Record client sign-off on a pending invoice |
| `GET` | `/api/tickets?status=&priority=&search=&clientId=` | Filtered support ticket queue |
| `POST` | `/api/tickets` | Submit a new support request |
| `PATCH` | `/api/tickets/{id}` | Update ticket status, priority, assignee, or resolution notes |

---

## License

MIT
