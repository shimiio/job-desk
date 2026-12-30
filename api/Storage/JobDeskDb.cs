using JobDesk.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace JobDesk.Api.Storage;

public class JobDeskDb(DbContextOptions<JobDeskDb> options) : DbContext(options)
{
    public DbSet<Application> Applications => Set<Application>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configuration)
    {
        // Names instead of numbers keep the database readable without the code.
        configuration.Properties<Status>().HaveConversion<string>();
        configuration.Properties<WorkFormat>().HaveConversion<string>();
        configuration.Properties<Language>().HaveConversion<string>();
        configuration.Properties<Requirement>().HaveConversion<string>();
        configuration.Properties<EventType>().HaveConversion<string>();
        configuration.Properties<DateTime>().HaveConversion<UtcConverter>();
    }

    protected override void OnModelCreating(ModelBuilder model)
    {
        // History is always read and saved together with its application and its order matters,
        // so it lives in a JSON column instead of a table of its own.
        model.Entity<Application>().ComplexCollection(application => application.Events, events => events.ToJson());
    }

    /// <summary>SQLite does not remember that a time is UTC, so it is marked again on reading.</summary>
    private sealed class UtcConverter() : ValueConverter<DateTime, DateTime>(
        value => value.ToUniversalTime(),
        value => DateTime.SpecifyKind(value, DateTimeKind.Utc));
}
