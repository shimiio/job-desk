using JobDesk.Api.Endpoints;
using JobDesk.Api.Json;
using JobDesk.Api.Storage;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("JobDesk")
    ?? throw new InvalidOperationException("Connection string 'JobDesk' is missing.");
builder.Services.AddDbContext<JobDeskDb>(options => options.UseSqlite(connectionString));
builder.Services.ConfigureHttpJsonOptions(options => JsonFormats.Configure(options.SerializerOptions));
builder.Services.AddProblemDetails();

var app = builder.Build();

// SQLite creates the file but not its folder.
var databaseFile = Path.GetFullPath(new SqliteConnectionStringBuilder(connectionString).DataSource);
Directory.CreateDirectory(Path.GetDirectoryName(databaseFile)!);

// There is only ever one instance, so updating the database on start is safe.
using (var scope = app.Services.CreateScope())
{
    scope.ServiceProvider.GetRequiredService<JobDeskDb>().Database.Migrate();
}

app.UseStatusCodePages(); // Gives errors without a body a short JSON explanation.

// The built site lies in wwwroot inside the Docker image. During development Vite serves it instead.
var siteFiles = new StaticFileOptions
{
    // Other files carry a hash in their name, but index.html must be checked each time to notice an update.
    OnPrepareResponse = file =>
    {
        if (file.File.Name == "index.html") file.Context.Response.Headers.CacheControl = "no-cache";
    },
};
app.UseStaticFiles(siteFiles);

app.MapApplications();
app.Map("/api/{**rest}", () => Results.NotFound());
app.MapFallbackToFile("index.html", siteFiles); // Pages such as /stats exist only in the browser.

app.Run();
