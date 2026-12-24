#pragma warning disable EF1001 // the cache of Entity Framework is internal
using System.Diagnostics;
using System.Reflection;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

/// <summary>Real ASP.NET Core without a network: this server takes its requests from the page, like the TestServer of Microsoft.</summary>

public static class Web
{
    static TaskCompletionSource<Func<IFeatureCollection, Task>> server = new();
    static bool watching;

    public static Task Ready => server.Task;

    /// <summary>Called before each start of a program.</summary>
    public static void Prepare()
    {
        server = new();
        // Entity Framework keeps the databases in memory for all programs of one process. Here every start is a new process.
        var cache = Microsoft.EntityFrameworkCore.Internal.ServiceProviderCache.Instance;
        foreach (var field in cache.GetType().GetFields(BindingFlags.Instance | BindingFlags.NonPublic))
            (field.GetValue(cache) as System.Collections.IDictionary)?.Clear();
        if (watching) return;
        watching = true;
        Environment.SetEnvironmentVariable("ASPNETCORE_PREVENTHOSTINGSTARTUP", "true");
        DiagnosticListener.AllListeners.Subscribe(new Watch());
    }

    record Request(string Method, string Url, string? Body, Dictionary<string, string>? Headers);

    public static async Task<string> Send(string json)
    {
        var r = JsonSerializer.Deserialize<Request>(json, JsonSerializerOptions.Web)!;
        var url = new Uri("http://localhost:5000" + r.Url);
        var body = Encoding.UTF8.GetBytes(r.Body ?? "");
        var request = new HttpRequestFeature { Method = r.Method, Scheme = "http", Protocol = "HTTP/1.1", Path = Uri.UnescapeDataString(url.AbsolutePath), RawTarget = r.Url, QueryString = url.Query, Body = new MemoryStream(body) };
        request.Headers.Host = "localhost:5000";
        if (body.Length > 0)
        {
            request.Headers.ContentLength = body.Length;
            request.Headers.ContentType = r.Body!.TrimStart()[0] is '{' or '[' or '"' ? "application/json" : "application/x-www-form-urlencoded";
        }
        foreach (var (key, value) in r.Headers ?? []) request.Headers[key] = value;
        var output = new MemoryStream();
        var features = new FeatureCollection();
        features.Set<IHttpRequestFeature>(request);
        features.Set<IHttpRequestBodyDetectionFeature>(new HasBody(body.Length > 0));
        features.Set<IHttpResponseFeature>(new HttpResponseFeature());
        features.Set<IHttpResponseBodyFeature>(new StreamResponseBodyFeature(output));
        var status = 500;
        try
        {
            await (await server.Task)(features);
            status = features.Get<IHttpResponseFeature>()!.StatusCode;
        }
        catch (Exception e)
        {
            output = new();
            Console.WriteLine($"fail: Microsoft.AspNetCore.Server.Kestrel[13]\n      An unhandled exception was thrown by the application.\n      {e.GetType().FullName}: {e.Message}");
        }
        var headers = features.Get<IHttpResponseFeature>()!.Headers.ToDictionary(h => h.Key, h => string.Join(" | ", h.Value.ToArray()));
        return JsonSerializer.Serialize(new { status, headers, @out = Encoding.UTF8.GetString(output.ToArray()) }, JsonSerializerOptions.Web);
    }

    record HasBody(bool CanHaveBody) : IHttpRequestBodyDetectionFeature;
    sealed class AddressList : IServerAddressesFeature { public ICollection<string> Addresses { get; } = new List<string>(); public bool PreferHostingUrls { get; set; } }

    sealed class PageServer : IServer
    {
        public IFeatureCollection Features { get; } = new FeatureCollection();
        public PageServer() => Features.Set<IServerAddressesFeature>(new AddressList());
        public Task StartAsync<T>(IHttpApplication<T> app, CancellationToken token) where T : notnull
        {
            server.TrySetResult(async features =>
            {
                var context = app.CreateContext(features);
                Exception? error = null;
                try { await app.ProcessRequestAsync(context); }
                catch (Exception e) { error = e; throw; }
                finally { app.DisposeContext(context, error); }
            });
            return Task.CompletedTask;
        }
        public Task StopAsync(CancellationToken token) => Task.CompletedTask;
        public void Dispose() { }
    }

    /// <summary>The page has no Ctrl+C, and a background thread for the console logger isn't there either.</summary>
    sealed class Lifetime : IHostLifetime
    {
        public Task WaitForStartAsync(CancellationToken token) => Task.CompletedTask;
        public Task StopAsync(CancellationToken token) => Task.CompletedTask;
    }
    sealed class PageLogs : ILoggerProvider, ILogger
    {
        readonly string name;
        public PageLogs() : this("") { }
        PageLogs(string name) => this.name = name;
        public ILogger CreateLogger(string category) => new PageLogs(category);
        public IDisposable? BeginScope<T>(T state) where T : notnull => null;
        public bool IsEnabled(LogLevel level) => level != LogLevel.None;
        public void Log<T>(LogLevel level, EventId id, T state, Exception? e, Func<T, Exception?, string> text)
        {
            if (name.StartsWith("Microsoft.Hosting") || (name.StartsWith("Microsoft.") && level < LogLevel.Warning) || name.Contains("DataProtection")) return;
            var word = level switch { LogLevel.Trace => "trce", LogLevel.Debug => "dbug", LogLevel.Information => "info", LogLevel.Warning => "warn", LogLevel.Error => "fail", _ => "crit" };
            Console.WriteLine($"{word}: {name}[{id.Id}]\n      {text(state, e)}" + (e is null ? "" : $"\n      {e.GetType().FullName}: {e.Message}"));
        }
        public void Dispose() { }
    }

    /// <summary>The builder of every host announces itself here. WebApplicationFactory uses the same way to reach into a program.</summary>
    sealed class Watch : IObserver<DiagnosticListener>, IObserver<KeyValuePair<string, object?>>
    {
        public void OnNext(DiagnosticListener listener) { if (listener.Name == "Microsoft.Extensions.Hosting") listener.Subscribe(this); }
        public void OnNext(KeyValuePair<string, object?> news)
        {
            if (news.Key != "HostBuilding") return;
            ((IHostBuilder)news.Value!).ConfigureServices(services =>
            {
                services.AddSingleton<IServer, PageServer>();
                services.AddSingleton<IHostLifetime, Lifetime>();
                foreach (var old in services.Where(s => s.ServiceType == typeof(ILoggerProvider)).ToList()) services.Remove(old);
                services.AddSingleton<ILoggerProvider, PageLogs>();
            });
        }
        public void OnCompleted() { }
        public void OnError(Exception error) { }
    }
}
