using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Nodes;

namespace JobDesk.Api.Tests;

/// <summary>
/// Talks to the API as the web client does: over HTTP and with plain JSON.
/// xUnit creates this class anew for every test, so each one starts with an empty database.
/// </summary>
public sealed class ApplicationTests : IDisposable
{
    private const string Address = "/api/applications";

    private readonly TestServer _server = new();
    private readonly HttpClient _client;

    public ApplicationTests()
    {
        _client = _server.CreateClient();
    }

    public void Dispose()
    {
        _client.Dispose();
        _server.Dispose();
    }

    [Fact]
    public async Task Saved_application_comes_back_unchanged()
    {
        JsonObject application = NewApplication("a");

        await Save(application);

        JsonArray stored = await GetAll();
        Assert.Single(stored);
        Assert.True(JsonNode.DeepEquals(application, stored[0]), $"Sent: {application}\nStored: {stored[0]}");
    }

    [Fact]
    public async Task Saving_again_overwrites_instead_of_adding()
    {
        JsonObject application = NewApplication("a");
        await Save(application);

        application["status"] = "rejected";
        await Save(application);

        JsonArray stored = await GetAll();
        Assert.Single(stored);
        Assert.Equal("rejected", (string?)stored[0]!["status"]);
    }

    [Fact]
    public async Task Delete_removes_only_the_given_application()
    {
        await Save(NewApplication("a"));
        await Save(NewApplication("b"));

        HttpResponseMessage response = await _client.DeleteAsync($"{Address}/a");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(["b"], await GetIds());
    }

    [Fact]
    public async Task Deleting_an_unknown_application_changes_nothing()
    {
        await Save(NewApplication("a"));

        HttpResponseMessage response = await _client.DeleteAsync($"{Address}/unknown");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(["a"], await GetIds());
    }

    [Theory]
    [InlineData("id", "another-id")]
    [InlineData("company", " ")]
    [InlineData("notes", null)]
    [InlineData("status", "maybe")]
    [InlineData("appliedOn", "30.12.2026")]
    [InlineData("nextStepTime", "25:00")]
    public async Task Wrong_value_is_refused(string field, string? value)
    {
        JsonObject application = NewApplication("a");
        application[field] = value;

        HttpResponseMessage response = await _client.PutAsJsonAsync($"{Address}/a", application);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty(await GetAll());
    }

    [Fact]
    public async Task Replacing_all_removes_what_was_stored_before()
    {
        await Save(NewApplication("old"));

        HttpResponseMessage response = await _client.PutAsJsonAsync(Address, new JsonArray(NewApplication("new")));

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(["new"], await GetIds());
    }

    [Fact]
    public async Task Replacing_with_repeated_ids_is_refused_and_keeps_the_old_data()
    {
        await Save(NewApplication("old"));

        HttpResponseMessage response = await _client.PutAsJsonAsync(Address, new JsonArray(NewApplication("new"), NewApplication("new")));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(["old"], await GetIds());
    }

    private async Task Save(JsonObject application)
    {
        HttpResponseMessage response = await _client.PutAsJsonAsync($"{Address}/{application["id"]}", application);
        response.EnsureSuccessStatusCode();
    }

    private async Task<JsonArray> GetAll()
    {
        JsonArray? applications = await _client.GetFromJsonAsync<JsonArray>(Address);
        return applications!;
    }

    private async Task<List<string>> GetIds()
    {
        JsonArray applications = await GetAll();
        return applications.Select(application => (string)application!["id"]!).ToList();
    }

    /// <summary>Written as JSON on purpose: a renamed C# property then breaks a test instead of the web client.</summary>
    private static JsonObject NewApplication(string id)
    {
        JsonObject application = JsonNode.Parse("""
            {
              "id": "",
              "company": "Café Größe",
              "position": "Junior .NET Developer",
              "url": "https://example.com/jobs?a=1&b=2",
              "salary": "€50k",
              "location": "Vienna, Austria",
              "workFormat": "On-site",
              "source": "AMS",
              "sentIn": "de",
              "requires": "both",
              "status": "applied",
              "appliedOn": "2026-12-30",
              "nextStep": "Call back",
              "nextStepOn": "2027-01-04",
              "nextStepTime": "09:30",
              "notes": "**Bold**\nSecond line",
              "description": "",
              "createdAt": "2026-12-30T10:05:01.230Z",
              "events": [
                { "id": "1", "at": "2026-12-30T10:05:01.230Z", "type": "created", "text": "Added to Job Desk", "to": null },
                { "id": "2", "at": "2026-12-30T10:06:00.000Z", "type": "status", "text": "Saved → Applied", "to": "applied" }
              ]
            }
            """)!.AsObject();
        application["id"] = id;
        return application;
    }
}
