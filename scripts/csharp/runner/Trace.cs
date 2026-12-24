using System.Diagnostics;
using System.Reflection;
using System.Reflection.Metadata;
using System.Reflection.Metadata.Ecma335;
using System.Text;
using System.Text.RegularExpressions;

/// <summary>Stack traces with the lines of the learner only. The runtime in the browser gives no line numbers, so they are read here.</summary>
static partial class Trace
{
    static Assembly? program;
    static MetadataReader? lines;

    public static void Use(Assembly assembly, byte[] pdb)
    {
        program = assembly;
        lines = MetadataReaderProvider.FromPortablePdbStream(new MemoryStream(pdb)).GetMetadataReader();
    }

    public static string Short(Exception e) => e.GetType().Name + ": " + e.Message;

    public static string Full(Exception e)
    {
        var text = new StringBuilder(e.GetType().FullName + ": " + e.Message);
        if (e.InnerException is { } inner) text.Append("\n ---> " + Full(inner).Replace("\n", "\n ") + "\n   --- End of inner exception stack trace ---");
        string last = "";
        int same = 0;
        foreach (var frame in new StackTrace(e).GetFrames())
        {
            var method = frame.GetMethod();
            if (method?.Module.Assembly != program || method!.DeclaringType?.Name == "PageChecks") continue;
            var (file, line) = Place(method, frame.GetILOffset());
            if (file.StartsWith("zz")) continue;
            var next = $"\n   at {Name(method)}({string.Join(", ", method.Name == "MoveNext" ? [] : method.GetParameters().Select(p => p.ParameterType.Name + " " + p.Name))})" + (line > 0 ? $" in {file}:line {line}" : "");
            if (next == last && ++same > 2) continue;
            if (next != last) same = 0;
            last = next;
            text.Append(next);
        }
        return text.ToString();
    }

    static (string file, int line) Place(MethodBase method, int offset)
    {
        try
        {
            var handle = MetadataTokens.MethodDefinitionHandle(method.MetadataToken).ToDebugInformationHandle();
            var best = ("", 0);
            foreach (var point in lines!.GetMethodDebugInformation(handle).GetSequencePoints())
                if (!point.IsHidden && (point.Offset <= offset || best.Item2 == 0)) best = (lines.GetString(lines.GetDocument(point.Document).Name), point.StartLine);
            return best;
        }
        catch (Exception) { return ("", 0); }
    }

    /// <summary>`Program.&lt;&lt;Main&gt;$&gt;g__Total|0_1` is the local function Total. The compiler hides async methods in classes, too.</summary>
    static string Name(MethodBase method)
    {
        var type = method.DeclaringType;
        var name = method.Name;
        if (name == "MoveNext" && type!.Name.StartsWith('<')) (name, type) = (type.Name[1..type.Name.LastIndexOf('>')], type.DeclaringType);
        while (type is not null && type.Name.StartsWith('<')) type = type.DeclaringType;
        var local = LocalFunction().Match(name);
        if (local.Success) name = local.Groups[1].Value;
        else if (Lambda().IsMatch(name)) return "(lambda)";
        name = Plain(name);
        if (name == ".ctor") return "new " + Clean(type);
        return type is null || (type.Name == "Program" && name != "Main") ? name : Clean(type) + "." + name;
    }
    static string Plain(string name) => name.Contains("<Main>$") || name == "Main>$" ? "Main" : name;
    static string Clean(Type? type) => type?.Name.Split('`')[0] ?? "";

    [GeneratedRegex(@"g__(\w+)\|")] private static partial Regex LocalFunction();
    [GeneratedRegex(@"^<(.+?)>b__")] private static partial Regex Lambda();
}
