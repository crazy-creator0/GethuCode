import { describe, it, expect } from 'vitest';
import { formatPrompt } from '../js/utils/promptText.js';

describe('text of a task', () => {
  it('keeps a list below a table out of the table', () => {
    const html = formatPrompt('Rules:\n\n| a | b |\n|---|---|\n| c | d |\n\n- one\n- `two`\n\nThe end');
    expect(html).toBe('Rules:<table class="prompt-table"><tr><th>a</th><th>b</th></tr><tr><td>c</td><td>d</td></tr></table><ul class="prompt-list"><li>one</li><li><code>two</code></li></ul>The end');
  });
  it('keeps a table below a list out of the last point', () => {
    expect(formatPrompt('- one\n\n| a |\n| b |')).toBe('<ul class="prompt-list"><li>one</li></ul><table class="prompt-table"><tr><th>a</th></tr><tr><td>b</td></tr></table>');
  });
});
