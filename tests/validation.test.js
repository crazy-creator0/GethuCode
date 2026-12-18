import { describe, it, expect } from 'vitest';
import { validateStateImport } from '../js/utils/validate.js';
import { defaultState } from '../js/engine/state.js';
import { getChallengeById } from '../js/engine/core.js';

describe('validateStateImport()', () => {
  it('rejects null', () => {
    expect(validateStateImport(null).valid).toBe(false);
  });

  it('rejects non-object', () => {
    expect(validateStateImport('string').valid).toBe(false);
  });

  it('rejects array', () => {
    expect(validateStateImport([]).valid).toBe(false);
  });

  it('rejects missing version', () => {
    expect(validateStateImport({ progress: {} }).valid).toBe(false);
  });

  it('rejects invalid version type', () => {
    expect(validateStateImport({ version: '4', progress: {} }).valid).toBe(false);
  });

  it('rejects missing progress', () => {
    expect(validateStateImport({ version: 4 }).valid).toBe(false);
  });

  it('rejects unrecognized fields', () => {
    expect(validateStateImport({ version: 4, progress: {}, malicious: 'payload' }).valid).toBe(false);
  });

  it('accepts valid state', () => {
    const state = defaultState();
    const result = validateStateImport(state);
    expect(result.valid).toBe(true);
  });

  it('accepts minimal valid state', () => {
    expect(validateStateImport({ version: 4, progress: {} }).valid).toBe(true);
  });
});

describe('getChallengeById()', () => {
  it('returns challenge for known id', () => {
    const ch = getChallengeById('html-01');
    expect(ch).not.toBeNull();
    expect(ch.id).toBe('html-01');
  });

  it('returns null for unknown id', () => {
    expect(getChallengeById('nonexistent-id-12345')).toBeNull();
  });

  it('returns null for empty string', () => {
    expect(getChallengeById('')).toBeNull();
  });
});
