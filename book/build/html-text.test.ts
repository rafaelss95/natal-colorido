import { expect, test } from 'vitest';
import { copyHtml, escapeHtml, strongHtml } from '#build/html-text.ts';

test('escapes the characters that HTML reserves', () => {
  expect(escapeHtml(`"Fit" & <page> 'A4'`)).toBe(
    '&quot;Fit&quot; &amp; &lt;page&gt; &#x27;A4&#x27;',
  );
});

test('escapes copy before it fills placeholders with markup', () => {
  expect(copyHtml('Help & questions: {email}', { email: strongHtml('a@b.c') })).toBe(
    'Help &amp; questions: <strong>a@b.c</strong>',
  );
});
