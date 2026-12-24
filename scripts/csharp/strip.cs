#:package Mono.Cecil@0.11.6
#:property PublishAot=false
// dotnet run strip.cs -- <target> <dll>...   The libraries of ASP.NET Core also hold finished machine code. WebAssembly can't use it, so leave it out.
using Mono.Cecil;

var folders = new DefaultAssemblyResolver();
foreach (var folder in args.Skip(1).Select(Path.GetDirectoryName).Append(Path.GetDirectoryName(typeof(object).Assembly.Location)).Distinct()) folders.AddSearchDirectory(folder);
foreach (var file in args.Skip(1))
{
    using var module = ModuleDefinition.ReadModule(file, new ReaderParameters { AssemblyResolver = folders });
    module.Attributes = (module.Attributes | ModuleAttributes.ILOnly) & ~(ModuleAttributes)4;
    module.Architecture = TargetArchitecture.I386;
    module.Write(Path.Combine(args[0], Path.GetFileName(file)));
}
