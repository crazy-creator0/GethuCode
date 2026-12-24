/** Rust track: js/data/rust/ has the exercises in the order of the lesson links (tests/rust-track.test.js checks it). */
import { RUST_BASICS } from './rust/basics.js';
import { RUST_SKILLS } from './rust/skills.js';
import { RUST_SERVER } from './rust/server.js';

export const RUST_EXERCISES = [...RUST_BASICS, ...RUST_SKILLS, ...RUST_SERVER];
