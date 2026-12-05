using Azure.Identity;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using PortfolioApi.Data;
using PortfolioApi.Models;
using PortfolioApi.Services;

var builder = WebApplication.CreateBuilder(args);

var dataProtection = builder.Services
    .AddDataProtection()
    .SetApplicationName("PortfolioApi");

var dataProtectionBlobUri = builder.Configuration["DataProtection:BlobUri"];
var dataProtectionManagedIdentityClientId =
    builder.Configuration["DataProtection:ManagedIdentityClientId"];

if (!string.IsNullOrWhiteSpace(dataProtectionBlobUri) &&
    !string.IsNullOrWhiteSpace(dataProtectionManagedIdentityClientId))
{
    dataProtection.PersistKeysToAzureBlobStorage(
        new Uri(dataProtectionBlobUri, UriKind.Absolute),
        new ManagedIdentityCredential(
            ManagedIdentityId.FromUserAssignedClientId(
                dataProtectionManagedIdentityClientId)));
}
else if (!string.IsNullOrWhiteSpace(dataProtectionBlobUri) ||
         !string.IsNullOrWhiteSpace(dataProtectionManagedIdentityClientId))
{
    throw new InvalidOperationException(
        "Both DataProtection:BlobUri and DataProtection:ManagedIdentityClientId must be configured together.");
}

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<PortfolioDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection"),
        sqlServerOptions => sqlServerOptions.EnableRetryOnFailure()
    ));

builder.Services.AddScoped<ProjectService>();
builder.Services.AddScoped<BlogpostService>();

builder.Services
    .AddIdentityApiEndpoints<User>()
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<PortfolioDbContext>();

builder.Services.AddAuthentication();

builder.Services.AddAuthorizationBuilder()
    .AddPolicy("CanEditPortfolio", policy =>
        policy.RequireRole("Editor", "Admin"))
    .AddPolicy("CanDeletePortfolio", policy =>
        policy.RequireRole("Admin"));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

const int databaseStartupAttempts = 30;

for (var attempt = 1; ; attempt++)
{
    try
    {
        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<PortfolioDbContext>();
        await db.Database.MigrateAsync();
        await DbSeeder.SeedAsync(app.Services);
        break;
    }
    catch (SqlException exception) when (
        exception.IsTransient && attempt < databaseStartupAttempts)
    {
        app.Logger.LogWarning(
            exception,
            "Database is not ready; retrying startup ({Attempt}/{MaxAttempts}).",
            attempt,
            databaseStartupAttempts);
        await Task.Delay(TimeSpan.FromSeconds(2));
    }
}

app.Run();

public partial class Program { }