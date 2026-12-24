/**
 * Ruby track. `ruby-code` runs with the official Ruby as WebAssembly (js/engine/ruby/core.js explains the test cases).
 * Order here = order of the links in languages/ruby/lesson/tutorial.md. scripts/check_ruby.mjs repeats everything with an installed Ruby.
 */
import { RUBY_BASICS } from './ruby/basics.js';
import { RUBY_SKILLS } from './ruby/skills.js';
import { RUBY_SERVER } from './ruby/server.js';

export const RUBY_EXERCISES = [...RUBY_BASICS, ...RUBY_SKILLS, ...RUBY_SERVER];
