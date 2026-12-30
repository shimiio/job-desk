using System.Globalization;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace JobDesk.Api.Json;

/// <summary>Makes the API speak the same formats as the web client.</summary>
public static class JsonFormats
{
    public static void Configure(JsonSerializerOptions options)
    {
        options.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase, allowIntegerValues: false));
        options.Converters.Add(new UtcTimeConverter());
        options.Converters.Add(new HourMinuteConverter());
        // Otherwise null would be accepted for texts that are declared as never null.
        options.RespectNullableAnnotations = true;
    }

    /// <summary>Same as toISOString() in JavaScript. The fixed length lets the client sort times as text.</summary>
    private sealed class UtcTimeConverter : JsonConverter<DateTime>
    {
        public override DateTime Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options) =>
            reader.GetDateTimeOffset().UtcDateTime;

        public override void Write(Utf8JsonWriter writer, DateTime value, JsonSerializerOptions options) =>
            writer.WriteStringValue(value.ToString("yyyy-MM-dd'T'HH:mm:ss.fff'Z'", CultureInfo.InvariantCulture));
    }

    /// <summary>"09:30", as in a time input.</summary>
    private sealed class HourMinuteConverter : JsonConverter<TimeOnly>
    {
        private const string Format = "HH':'mm";

        public override TimeOnly Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options) =>
            TimeOnly.TryParseExact(reader.GetString(), Format, CultureInfo.InvariantCulture, DateTimeStyles.None, out var time)
                ? time
                : throw new JsonException("A time should look like 09:30.");

        public override void Write(Utf8JsonWriter writer, TimeOnly value, JsonSerializerOptions options) =>
            writer.WriteStringValue(value.ToString(Format, CultureInfo.InvariantCulture));
    }
}
