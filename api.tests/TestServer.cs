using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace JobDesk.Api.Tests;

/// <summary>The real API running in memory, with an empty database file of its own.</summary>
public class TestServer : WebApplicationFactory<Program>
{
    private readonly string _databaseFile = Path.Combine(Path.GetTempPath(), $"job-desk-test-{Guid.NewGuid()}.db");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        // Without pooling the file is released at once and can be deleted.
        builder.UseSetting("ConnectionStrings:JobDesk", $"Data Source={_databaseFile};Pooling=False");
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        File.Delete(_databaseFile);
    }
}
