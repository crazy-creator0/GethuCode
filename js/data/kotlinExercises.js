/**
 * Kotlin track. `kotlin-code` runs with the real Kotlin compiler (js/engine/kotlin/core.js explains the test cases).
 * Order here = order of the links in languages/kotlin/lesson/tutorial.md. scripts/check_kotlin.mjs repeats every solution with the installed Kotlin.
 */
import { KOTLIN_BASICS } from './kotlin/basics.js';
import { KOTLIN_SKILLS } from './kotlin/skills.js';
import { KOTLIN_SERVER } from './kotlin/server.js';

export const KOTLIN_EXERCISES = [...KOTLIN_BASICS, ...KOTLIN_SKILLS, ...KOTLIN_SERVER];
