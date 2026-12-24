/**
 * Go track. `go-code` runs with the real Go compiler (js/engine/go/core.js explains the test cases).
 * Order here = order of the links in languages/go/lesson/tutorial.md. scripts/check_go.mjs repeats every solution with the installed Go.
 */
import { GO_BASICS } from './go/basics.js';
import { GO_SKILLS } from './go/skills.js';
import { GO_SERVER } from './go/server.js';

export const GO_EXERCISES = [...GO_BASICS, ...GO_SKILLS, ...GO_SERVER];
