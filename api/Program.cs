using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
using ProjectPulse.Api.Data;
using ProjectPulse.Api.Middleware;
using ProjectPulse.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// Database configuration (SQLite by default; swap UseSqlite -> UseSqlServer for SQL Server)
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? "Data Source=projectpulse.db";

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(connectionString));

// Application services
builder.Services.AddScoped<IClientService, ClientService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();
builder.Services.AddScoped<IProjectService, ProjectService>();
builder.Services.AddScoped<IInvoiceService, InvoiceService>();
builder.Services.AddScoped<ITicketService, TicketService>();

// Controllers with clean string enum JSON serialization
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

// CORS policy for local Vite dev server
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? new[] { "http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:4173" };

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy.WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

// Swagger / OpenAPI enabled by default for easy API exploration
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "ProjectPulse API",
        Version = "v1",
        Description = "Client Portal & Operations Dashboard REST API built with ASP.NET Core 8 and EF Core."
    });
});

var app = builder.Build();

// Automatic database creation and realistic demo seeding on startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await DbSeeder.SeedAsync(db);
}

app.UseMiddleware<ExceptionHandlingMiddleware>();

app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "ProjectPulse API v1");
    options.RoutePrefix = "swagger";
});

app.UseCors("FrontendPolicy");
app.UseAuthorization();

app.MapGet("/api/health", () => Results.Ok(new
{
    status = "healthy",
    service = "ProjectPulse.Api",
    timestamp = DateTime.UtcNow
}));

app.MapControllers();

app.Run();
