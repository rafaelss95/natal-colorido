import type { Page } from '@playwright/test';

export function securityViolations(page: Page): ReadonlyArray<string> {
  const violations: string[] = [];
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) {
      violations.push(message.text());
    }
  });
  return violations;
}
