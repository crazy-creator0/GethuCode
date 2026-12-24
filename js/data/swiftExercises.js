/**
 * Swift track. `swift-code` runs with the real Swift compiler (js/engine/testGrader.js explains the test cases).
 * Order here = order of the links in languages/swift/lesson/tutorial.md. scripts/check_swift.mjs repeats every solution with the installed Swift.
 */
import { SWIFT_BASICS } from './swift/basics.js';
import { SWIFT_SKILLS } from './swift/skills.js';
import { SWIFT_SERVER } from './swift/server.js';

export const SWIFT_EXERCISES = [...SWIFT_BASICS, ...SWIFT_SKILLS, ...SWIFT_SERVER];
