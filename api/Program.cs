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
app.MapApplications();

app.Run();
