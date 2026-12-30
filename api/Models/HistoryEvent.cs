namespace JobDesk.Api.Models;

/// <summary>Something that happened to an application: a status change, a note, a finished step.</summary>
public class HistoryEvent
{
    public required string Id { get; set; }

    /// <summary>UTC.</summary>
    public required DateTime At { get; set; }

    public required EventType Type { get; set; }
    public string Text { get; set; } = "";

    /// <summary>The new status, for status events.</summary>
    public Status? To { get; set; }
}
