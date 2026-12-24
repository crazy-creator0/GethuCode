using System.Reflection;
using System.Text.Json;
using Xunit;
using Xunit.Sdk;

/// <summary>A small runner for xUnit tests. The real one needs threads.</summary>
public static class Tests
{
    record Result(string Name, bool Ok, string? Error);

    public static async Task<string> Run(Assembly program, Func<Exception, string> explain)
    {
        var results = new List<Result>();
        foreach (var type in program.GetTypes().Where(t => t.IsClass && !t.IsAbstract))
        {
            var instance = 0;
            foreach (var method in type.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static).Where(m => m.GetCustomAttribute<FactAttribute>() is { Skip: null }).OrderBy(m => m.MetadataToken))
            {
                IEnumerable<object?[]> rows = [[]];
                if (method.GetCustomAttribute<TheoryAttribute>() is not null)
                    rows = method.GetCustomAttributes<DataAttribute>().SelectMany(d => d.GetData(method)).ToList();
                foreach (var row in rows)
                {
                    var name = type.Name + "." + method.Name + (row.Length > 0 ? "(" + string.Join(", ", method.GetParameters().Zip(row, (p, v) => p.Name + ": " + Show(v))) + ")" : "");
                    try
                    {
                        // Every test gets an object of its own, as in xUnit.
                        instance++;
                        var target = method.IsStatic ? null : Activator.CreateInstance(type);
                        try
                        {
                            if (target is IAsyncLifetime life) await life.InitializeAsync();
                            var values = method.GetParameters().Select((p, i) => i < row.Length ? Fit(row[i], p.ParameterType) : p.DefaultValue).ToArray();
                            if (method.Invoke(target, BindingFlags.DoNotWrapExceptions, null, values, null) is Task task) await task;
                        }
                        finally
                        {
                            if (target is IAsyncLifetime life) await life.DisposeAsync();
                            (target as IDisposable)?.Dispose();
                        }
                        results.Add(new(name, true, null));
                    }
                    catch (Exception e) { results.Add(new(name, false, explain(e is TargetInvocationException { InnerException: { } inner } ? inner : e))); }
                }
            }
        }
        return JsonSerializer.Serialize(results, JsonSerializerOptions.Web);
    }
    static string Show(object? value) => value switch { null => "null", string s => "\"" + s + "\"", bool b => b ? "True" : "False", IFormattable f => f.ToString(null, System.Globalization.CultureInfo.InvariantCulture), _ => value.ToString()! };
    /// <summary>[InlineData(5)] may stand for a decimal or a long.</summary>
    static object? Fit(object? value, Type type)
    {
        type = Nullable.GetUnderlyingType(type) ?? type;
        return value is IConvertible && value.GetType() != type && typeof(IConvertible).IsAssignableFrom(type) && !type.IsEnum ? Convert.ChangeType(value, type, System.Globalization.CultureInfo.InvariantCulture) : value;
    }
}
