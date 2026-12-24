using System.Reflection;
using System.Runtime.InteropServices.JavaScript;
using System.Runtime.Loader;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Emit;

/// <summary>Compiles and starts C# programs. js/engine/csharp/core.js calls the methods with [JSExport].</summary>
public static partial class Runner
{
    record Source(string Name, string Text);
    record Problem(string File, int Line, int Column, string Id, string Text);
    record Ended(int Code, string? Error);
    record Built(byte[] Code, byte[] Pdb, bool Starts);

    static readonly List<MetadataReference> references = [];
    static readonly Dictionary<int, Built> programs = [];
    static readonly CSharpParseOptions parsing = new(LanguageVersion.Latest);
    static readonly JsonSerializerOptions json = new() { PropertyNamingPolicy = JsonNamingPolicy.CamelCase, DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull };
    static readonly Dictionary<string, Type> helpers = [];
    static Assembly? current;
    static Task<Ended>? main;
    static int count;

    static string root = "";

#if NATIVE
    public static Task Main(string[] args) => Serve(args[0]);
#else
    public static void Main() { }

    [JSImport("write", "page")] static partial void Write(string text);
#endif

    sealed class PageWriter : TextWriter
    {
        public override Encoding Encoding => Encoding.UTF8;
        public override void Write(char value) => Runner.Write(value.ToString());
        public override void Write(string? value) { if (!string.IsNullOrEmpty(value)) Runner.Write(value); }
        public override void Write(char[] buffer, int index, int count) => Runner.Write(new string(buffer, index, count));
        public override void WriteLine(string? value) => Runner.Write(value + "\n");
    }

    /// <summary>Makes a library usable for the learner's code. `load` is false for the ones that the runtime has already.</summary>
    [JSExport]
    static void Add(byte[] dll, bool load)
    {
        references.Add(MetadataReference.CreateFromImage(dll));
        if (!load) return;
        var loaded = AssemblyLoadContext.Default.LoadFromStream(new MemoryStream(dll));
        if (loaded.GetName().Name == "pagehelpers")
            foreach (var type in loaded.GetExportedTypes()) helpers[type.Name] = type;
    }

    /// <summary>Compiles files. A file whose name starts with "Program" gets line numbers in its stack traces.</summary>
    [JSExport]
    static string Compile(string sources)
    {
        var trees = new List<SyntaxTree>();
        foreach (var source in JsonSerializer.Deserialize<Source[]>(sources, json)!)
        {
            // Without a path in the tree, the checksum comes from this line. The compiler would wait for a second thread otherwise.
            var head = $"#pragma checksum \"{source.Name}\" \"{{8829d00f-11b8-4213-878b-770e8597ac16}}\" \"00\"\n#line 1 \"{source.Name}\"\n";
            trees.Add(CSharpSyntaxTree.ParseText(head + source.Text, parsing, "", Encoding.UTF8));
        }
        var starts = trees.Any(tree => tree.GetCompilationUnitRoot().Members.Any(m => m is GlobalStatementSyntax) ||
            tree.GetRoot().DescendantNodes(n => n is not BlockSyntax).OfType<MethodDeclarationSyntax>().Any(m => m.Identifier.Text == "Main" && m.Modifiers.Any(SyntaxKind.StaticKeyword)));
        var options = new CSharpCompilationOptions(starts ? OutputKind.ConsoleApplication : OutputKind.DynamicallyLinkedLibrary,
            nullableContextOptions: NullableContextOptions.Enable, optimizationLevel: OptimizationLevel.Debug, concurrentBuild: false, allowUnsafe: true);
        var id = ++count;
        var compilation = CSharpCompilation.Create("program" + id, trees, references, options);
        using MemoryStream code = new(), pdb = new();
        var result = compilation.Emit(code, pdb, options: new EmitOptions(debugInformationFormat: DebugInformationFormat.PortablePdb));
        Problem[] Read(DiagnosticSeverity severity) => [.. result.Diagnostics.Where(d => d.Severity == severity).Select(d =>
        {
            var place = d.Location.GetMappedLineSpan();
            return new Problem(place.Path ?? "", place.StartLinePosition.Line + 1, place.StartLinePosition.Character + 1, d.Id, d.GetMessage());
        }).OrderBy(p => p.File, StringComparer.Ordinal).ThenBy(p => p.Line).ThenBy(p => p.Column)];
        if (result.Success) programs[id] = new Built(code.ToArray(), pdb.ToArray(), starts);
        return JsonSerializer.Serialize(new { id, starts, errors = Read(DiagnosticSeverity.Error), warnings = Read(DiagnosticSeverity.Warning) }, json);
    }

    /// <summary>Empties the folder of the program and puts files into it.</summary>
    [JSExport]
    static void Files(string files)
    {
        var folder = root + "/work";
        Directory.SetCurrentDirectory(root + "/");
        if (Directory.Exists(folder)) Directory.Delete(folder, true);
        Directory.CreateDirectory(folder);
        Directory.SetCurrentDirectory(folder);
        foreach (var (name, text) in JsonSerializer.Deserialize<Dictionary<string, string>>(files)!)
        {
            if (Path.GetDirectoryName(name) is { Length: > 0 } inner) Directory.CreateDirectory(inner);
            File.WriteAllText(name, text);
        }
    }

    static Assembly Fresh(int id, string input)
    {
        var built = programs[id];
        helpers.GetValueOrDefault("Web")?.GetMethod("Prepare")!.Invoke(null, null);
        var writer = new PageWriter();
        Console.SetOut(writer);
        Console.SetError(writer);
        Console.SetIn(new StringReader(input));
        // Static fields start again with every load.
        current = new AssemblyLoadContext(null, isCollectible: true).LoadFromStream(new MemoryStream(built.Code));
        Trace.Use(current, built.Pdb);
        return current;
    }

    /// <summary>Starts the program. Resolves when it has ended.</summary>
    [JSExport]
    static async Task<string> Start(int id, string[] args, string input) => JsonSerializer.Serialize(await RunMain(Fresh(id, input), args), json);

    /// <summary>Starts a web program and resolves when it can answer requests ("") or has ended before.</summary>
    [JSExport]
    static async Task<string> StartWeb(int id, string[] args)
    {
        var program = Fresh(id, "");
#if NATIVE
        main = Task.Run(() => RunMain(program, args)); // app.Run() blocks its thread
#else
        main = RunMain(program, args);
#endif
        var ready = (Task)helpers["Web"].GetProperty("Ready")!.GetValue(null)!;
        await Task.WhenAny(main, ready);
        return ready.IsCompleted ? "" : JsonSerializer.Serialize(await main, json);
    }

    /// <summary>Sends one request (JSON) to the web program that runs. The answer is JSON, too.</summary>
    [JSExport]
    static Task<string> Send(string request) => (Task<string>)helpers["Web"].GetMethod("Send")!.Invoke(null, [request])!;

    /// <summary>Loads a program without starting it, for the checks.</summary>
    [JSExport]
    static void Load(int id) => Fresh(id, "");

    /// <summary>Asks the generated class PageChecks for the answer of one check.</summary>
    [JSExport]
    static async Task<string> Answer(int check)
    {
        try { return await (Task<string>)current!.GetType("PageChecks")!.GetMethod("Answer")!.Invoke(null, [check])!; }
        catch (Exception e) { return Trace.Short(e); }
    }

    /// <summary>Runs the methods with [Fact] and [Theory].</summary>
    [JSExport]
    static Task<string> Test(int id) => (Task<string>)helpers["Tests"].GetMethod("Run")!.Invoke(null, [Fresh(id, ""), (Func<Exception, string>)Trace.Full])!;

    static async Task<Ended> RunMain(Assembly program, string[] args)
    {
        try
        {
            var entry = program.EntryPoint!;
            // The entry point of an async program waits with a blocked thread. The page has only one, so take the async method behind it.
            const BindingFlags all = BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic;
            entry = entry.DeclaringType!.GetMethods(all).FirstOrDefault(m => m.Name is "Main" or "<Main>$" && typeof(Task).IsAssignableFrom(m.ReturnType)) ?? entry;
            var answer = entry.Invoke(null, BindingFlags.DoNotWrapExceptions, null, entry.GetParameters().Length == 0 ? [] : [args], null);
            if (answer is Task task) await task;
            return new Ended(answer switch { int code => code, Task<int> t => t.Result, _ => Environment.ExitCode }, null);
        }
        catch (Exception e) when (e is PlatformNotSupportedException && helpers.TryGetValue("Web", out var web) && ((Task)web.GetProperty("Ready")!.GetValue(null)!).IsCompleted)
        {
            await Task.Delay(-1); // app.Run() wants to block the thread. The server is up already, so go on without blocking.
            return new Ended(0, null);
        }
        catch (Exception e) { return new Ended(134, "Unhandled exception. " + Trace.Full(e)); }
        finally { Environment.ExitCode = 0; }
    }
}
