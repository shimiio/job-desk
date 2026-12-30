namespace JobDesk.Api.Models;

/// <summary>One job application. Mirrors <c>Application</c> in web/src/lib/types.ts.</summary>
public class Application
{
    /// <summary>Created by the client, so a new entry shows up before the server answers.</summary>
    public required string Id { get; set; }

    public required string Company { get; set; }
    public string Position { get; set; } = "";
    public string Url { get; set; } = "";
    public string Salary { get; set; } = "";
    public string Location { get; set; } = "";
    public required WorkFormat WorkFormat { get; set; }

    /// <summary>The portal the posting was found on.</summary>
    public string Source { get; set; } = "";

    /// <summary>Language the application was written in.</summary>
    public Language? SentIn { get; set; }

    /// <summary>Languages the posting asks for.</summary>
    public Requirement? Requires { get; set; }

    public required Status Status { get; set; }

    /// <summary>Calendar date without a time zone; null until the application is sent.</summary>
    public DateOnly? AppliedOn { get; set; }

    public string NextStep { get; set; } = "";
    public DateOnly? NextStepOn { get; set; }
    public TimeOnly? NextStepTime { get; set; }

    /// <summary>Markdown.</summary>
    public string Notes { get; set; } = "";

    /// <summary>Copy of the original posting, plain text.</summary>
    public string Description { get; set; } = "";

    /// <summary>UTC.</summary>
    public required DateTime CreatedAt { get; set; }

    /// <summary>History, oldest first.</summary>
    public List<HistoryEvent> Events { get; set; } = [];
}
