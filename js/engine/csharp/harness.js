/** The C# files that stand next to the learner's file: the using lines of every project, and the class that answers the checks. */

const usings = names => names.map(n => 'global using ' + n + ';\n').join('');
const ALWAYS = usings(['System', 'System.Collections.Generic', 'System.IO', 'System.Linq', 'System.Net.Http', 'System.Threading', 'System.Threading.Tasks']);
const WEB = usings(['Microsoft.AspNetCore.Builder', 'Microsoft.AspNetCore.Hosting', 'Microsoft.AspNetCore.Http', 'Microsoft.AspNetCore.Routing', 'Microsoft.Extensions.Configuration', 'Microsoft.Extensions.DependencyInjection', 'Microsoft.Extensions.Hosting', 'Microsoft.Extensions.Logging', 'System.Net.Http.Json']);
const withoutTexts = source => source.replace(/"(?:\\.|[^"\\\n])*"|\/\/.*/g, '""');

export const isWeb = source => /\bWebApplication\b|\bMicrosoft\.AspNetCore\b/.test(withoutTexts(source));
export const hasTests = source => /\[(?:Fact|Theory)\b/.test(withoutTexts(source));
/** ASP.NET Core, Entity Framework and xUnit load only when a program uses them. */
export const needsLibraries = source => isWeb(source) || hasTests(source) || /\bMicrosoft\.(?:Extensions|EntityFrameworkCore)\b|\bXunit\b/.test(withoutTexts(source));

/** `dotnet new console` and `dotnet new web` add these using lines, so nobody has to write them. */
export const usingsFile = source => ({ name: 'zz_usings.cs', text: ALWAYS + (isWeb(source) ? WEB : '') + (hasTests(source) ? usings(['Xunit']) : '') });

/** `// try: POST /orders {"tea": 2} with X-Key: b and Accept: c` lines of a server example. */
export function tryLines(source) {
  return [...source.matchAll(/^\/\/ try: ([A-Z]+) (\S+)(?: (?!with )(.*?))?(?: with (.+))?$/gm)].map(([, method, url, body, headers]) => ({
    method, url, ...(body ? { body } : {}),
    headers: Object.fromEntries((headers || '').split(' and ').filter(Boolean).map(h => { const i = h.indexOf(':'); return [h.slice(0, i).trim(), h.slice(i + 1).trim()]; }))
  }));
}

/**
 * Values become text like this: a string in quotes, true and false like in the code, a list as [1, 2], a dictionary as {"a": 1},
 * a tuple as (1, 2), a record as C# prints it, an exception as `ArgumentException: text`.
 */
export function checksFile(checks, more = '') {
  const cases = checks.map(([tc, i]) => tc.body ? `            case ${i}: return Show(await Check${i}());` : `            case ${i}: return Show(${tc.run});`).join('\n');
  const bodies = checks.filter(([tc]) => tc.body).map(([tc, i]) => `    static async Task<object?> Check${i}()\n    {\n${tc.body}\n    }`).join('\n');
  return `#pragma warning disable
public static class PageChecks
{
    public static async Task<string> Answer(int check)
    {
        switch (check)
        {
${cases}
        }
        return "";
    }
${bodies}

    public static string Show(object? value) => value switch
    {
        null => "null",
        string s => "\\"" + s.Replace("\\\\", "\\\\\\\\").Replace("\\"", "\\\\\\"").Replace("\\n", "\\\\n") + "\\"",
        char c => "'" + c + "'",
        bool b => b ? "true" : "false",
        Exception e => e.GetType().Name + ": " + e.Message,
        decimal d => (d / 1.0000000000000000000000000000m).ToString(System.Globalization.CultureInfo.InvariantCulture), // 2.50 is 2.5
        DateTime d => d.ToString("yyyy-MM-dd HH:mm:ss"),
        DateOnly d => d.ToString("yyyy-MM-dd"),
        System.Runtime.CompilerServices.ITuple t => "(" + string.Join(", ", Enumerable.Range(0, t.Length).Select(i => Show(t[i]))) + ")",
        System.Collections.IDictionary d => "{" + string.Join(", ", d.Keys.Cast<object>().Select(k => Show(k) + ": " + Show(d[k]))) + "}",
        System.Collections.IEnumerable list => "[" + string.Join(", ", list.Cast<object?>().Select(Show)) + "]",
        IFormattable f => f.ToString(null, System.Globalization.CultureInfo.InvariantCulture),
        _ => value.ToString() ?? ""
    };
}
${more}`;
}
