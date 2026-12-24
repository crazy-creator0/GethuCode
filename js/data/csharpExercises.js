/**
 * C# track. `csharp-code` runs with the real C# compiler and .NET (js/engine/csharp/core.js explains the test cases).
 * Order here = order of the links in languages/csharp/lesson/tutorial.md. scripts/check_csharp.mjs repeats everything with the installed .NET.
 */
import { CSHARP_BASICS } from './csharp/basics.js';
import { CSHARP_SKILLS } from './csharp/skills.js';
import { CSHARP_SERVER } from './csharp/server.js';

export const CSHARP_EXERCISES = [...CSHARP_BASICS, ...CSHARP_SKILLS, ...CSHARP_SERVER];
