using System.Reflection;
using System.Runtime.Loader;
using System.Text;
using System.Text.Json;
using Microsoft.CodeAnalysis;

/// <summary>Reads calls like {"id":1,"method":"Compile","args":["..."]} line by line and answers {"id":1,"value":...}. Printed text comes as {"text":...}.</summary>
public static partial class Runner
{
    static readonly TextWriter answers = new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false)) { AutoFlush = true };

    static void Write(string text) { lock (answers) answers.WriteLine(JsonSerializer.Serialize(new { text })); }

    static async Task Serve(string folder)
    {
        foreach (var dll in ((string)AppContext.GetData("TRUSTED_PLATFORM_ASSEMBLIES")!).Split(Path.PathSeparator))
            if (Path.GetFileName(dll) is not ("native.dll" or "runner.dll")) references.Add(MetadataReference.CreateFromFile(dll));
        foreach (var type in Assembly.Load("pagehelpers").GetExportedTypes()) helpers[type.Name] = type;
        root = folder;
        var input = new StreamReader(Console.OpenStandardInput(), Encoding.UTF8);
        while (await input.ReadLineAsync() is { } line)
        {
            using var call = JsonDocument.Parse(line);
            var id = call.RootElement.GetProperty("id").GetInt32();
            var method = typeof(Runner).GetMethod(call.RootElement.GetProperty("method").GetString()!, BindingFlags.Static | BindingFlags.NonPublic | BindingFlags.Public)!;
            var args = method.GetParameters().Select((p, i) => call.RootElement.GetProperty("args")[i].Deserialize(p.ParameterType)).ToArray();
            object? value = null;
            string? error = null;
            try
            {
                value = method.Invoke(null, BindingFlags.DoNotWrapExceptions, null, args, null);
                if (value is Task<string> task) value = await task;
            }
            catch (Exception e) { error = e.ToString(); }
            lock (answers) answers.WriteLine(JsonSerializer.Serialize(new { id, value, error }));
        }
    }
}
