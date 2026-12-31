using JobDesk.Api.Models;
using JobDesk.Api.Storage;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace JobDesk.Api.Endpoints;

/// <summary>The operations of <c>Repository</c> in web/src/lib/repository.ts.</summary>
public static class ApplicationEndpoints
{
    public static void MapApplications(this IEndpointRouteBuilder routes)
    {
        var applications = routes.MapGroup("/api/applications");
        applications.MapGet("/", List);
        applications.MapPut("/{id}", Save);
        applications.MapPut("/", ReplaceAll);
        applications.MapDelete("/{id}", Remove);
    }

    private static Task<List<Application>> List(JobDeskDb db, CancellationToken cancellation) =>
        db.Applications.AsNoTracking().OrderBy(application => application.CreatedAt).ToListAsync(cancellation);

    /// <summary>Adds the application or overwrites it. Repeating the same request changes nothing.</summary>
    private static async Task<Results<NoContent, ProblemHttpResult>> Save(
        string id, Application application, JobDeskDb db, CancellationToken cancellation)
    {
        if (application.Id != id) return Invalid("The id in the address and in the application differ.");
        if (FindProblem(application) is { } problem) return Invalid(problem);

        if (await db.Applications.AnyAsync(existing => existing.Id == id, cancellation)) db.Update(application);
        else db.Add(application);
        await db.SaveChangesAsync(cancellation);
        return TypedResults.NoContent();
    }

    private static async Task<IResult> Remove(string id, JobDeskDb db, CancellationToken cancellation)
    {
        await db.Applications.Where(application => application.Id == id).ExecuteDeleteAsync(cancellation);

        return TypedResults.NoContent();
    }

    /// <summary>Restores a backup: everything stored before is removed.</summary>
    private static async Task<Results<NoContent, ProblemHttpResult>> ReplaceAll(
        List<Application> applications, JobDeskDb db, CancellationToken cancellation)
    {
        if (applications.Select(FindProblem).FirstOrDefault(problem => problem is not null) is { } problem) return Invalid(problem);
        if (applications.DistinctBy(application => application.Id).Count() != applications.Count) return Invalid("Two applications have the same id.");

        // Both steps succeed or neither does, so a failure cannot leave the database empty.
        await using var transaction = await db.Database.BeginTransactionAsync(cancellation);
        await db.Applications.ExecuteDeleteAsync(cancellation);
        db.AddRange(applications);
        await db.SaveChangesAsync(cancellation);
        await transaction.CommitAsync(cancellation);
        return TypedResults.NoContent();
    }

    /// <summary>Checks what the types alone cannot: a missing field or an unknown status never gets this far.</summary>
    private static string? FindProblem(Application application)
    {
        if (string.IsNullOrWhiteSpace(application.Id)) return "An application needs an id.";
        if (string.IsNullOrWhiteSpace(application.Company)) return "An application needs a company.";
        return null;
    }

    private static ProblemHttpResult Invalid(string detail) =>
        TypedResults.Problem(detail, statusCode: StatusCodes.Status400BadRequest);
}
