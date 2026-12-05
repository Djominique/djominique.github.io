
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using PortfolioApi.Data;

namespace PortfolioApi.Tests;

public class CustomWebApplicationFactory : WebApplicationFactory<Program>
{
    private const string LocalTestConnection =
        @"Server=DESKTOP-UC9ROU3\SQLEXPRESS;Database=PortfolioTestDb;Trusted_Connection=True;TrustServerCertificate=True";

    private static readonly string TestConnection = GetTestConnection();

    private static string GetTestConnection()
    {
        var connectionString =
            Environment.GetEnvironmentVariable("PORTFOLIO_TEST_CONNECTION");

        if (string.IsNullOrWhiteSpace(connectionString))
        {
            connectionString = LocalTestConnection;
        }

        var connection = new SqlConnectionStringBuilder(connectionString);

        if (!string.Equals(
                connection.InitialCatalog,
                "PortfolioTestDb",
                StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException(
                "Integration tests must use the PortfolioTestDb database.");
        }

        return connection.ConnectionString;
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Development");

        builder.ConfigureTestServices(services =>
        {
            // Normale database-instellingen verwijderen.
            services.RemoveAll<IDbContextOptionsConfiguration<PortfolioDbContext>>();
            services.RemoveAll<DbContextOptions<PortfolioDbContext>>();

            // Alleen de testdatabase gebruiken.
            services.AddDbContext<PortfolioDbContext>(options =>
                options.UseSqlServer(TestConnection));
        });
    }
}
