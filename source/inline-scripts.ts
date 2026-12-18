import { transformSync } from 'esbuild';

const readableInlineScripts = {
  enhancement: "document.documentElement.dataset.enhanced = '';",
  phaseTexts: `for (const span of document.querySelectorAll('[data-phase-text]')) {
  span.textContent = span.dataset.phaseText;
}`,
  pricePhase: `(() => {
  const DECEMBER_MONTH_NUMBER = 12;
  const LAST_DAYS_START_DAY_NUMBER = 21;
  const LAST_DAY_NUMBER = 24;
  const parts = new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'numeric',
    timeZone: 'America/Sao_Paulo',
  }).formatToParts(new Date());
  const partNumber = (type) => Number(parts.find((part) => part.type === type)?.value);
  const dayNumber = partNumber('day');
  const isDecember = partNumber('month') === DECEMBER_MONTH_NUMBER;
  let phase = 'offer';
  if (!isDecember || dayNumber > LAST_DAY_NUMBER) {
    phase = 'regular';
  } else if (dayNumber === LAST_DAY_NUMBER) {
    phase = 'last-day';
  } else if (dayNumber >= LAST_DAYS_START_DAY_NUMBER) {
    phase = 'last-days';
  }
  document.querySelector('[data-part="store"]').dataset.pricePhase = phase;
})();`,
  theme: `(() => {
  const savedTheme = (() => {
    try {
      return localStorage.getItem('natal-colorido:theme');
    } catch {
      return null;
    }
  })();
  const prefersDark = globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches === true;
  const isDark = savedTheme === 'dark' || (savedTheme !== 'light' && prefersDark);
  document.querySelector('[data-part="store"]').dataset.theme = isDark ? 'dark' : 'light';
})();`,
} as const;

export const inlineScripts: Readonly<Record<InlineScriptName, string>> = import.meta.env.PROD
  ? compactInlineScripts(readableInlineScripts)
  : readableInlineScripts;

export function compactInlineScript(script: string): string {
  const { code } = transformSync(script, { legalComments: 'none', minify: true, target: 'esnext' });
  return code.trim();
}

export function servedInlineScript(script: string): string {
  return import.meta.env.PROD ? compactInlineScript(script) : script;
}

export async function scriptHash(code: string): Promise<`sha256-${string}`> {
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
  return `sha256-${btoa(String.fromCodePoint(...new Uint8Array(digest)))}`;
}

function compactInlineScripts(
  scripts: Readonly<Record<InlineScriptName, string>>,
): Record<InlineScriptName, string> {
  return {
    enhancement: compactInlineScript(scripts.enhancement),
    phaseTexts: compactInlineScript(scripts.phaseTexts),
    pricePhase: compactInlineScript(scripts.pricePhase),
    theme: compactInlineScript(scripts.theme),
  };
}

type InlineScriptName = keyof typeof readableInlineScripts;
