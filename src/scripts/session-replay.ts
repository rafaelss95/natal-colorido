import type { SessionReplay } from '#source/session-replay';

const IDLE_FALLBACK_DELAY_IN_MILLISECONDS = 2000;
const optionsText = document.querySelector<HTMLElement>('[data-part="session-replay"]')?.dataset
  .options;
async function startRecording(): Promise<void> {
  if (optionsText == null) {
    return;
  }
  const { apiHost, projectKey } = JSON.parse(optionsText) as SessionReplay;
  if (projectKey == null) {
    return;
  }
  const { default: posthog } = await import('posthog-js');
  posthog.init(projectKey, {
    api_host: apiHost,
    defaults: '2026-08-30',
    disable_surveys: true,
    persistence: 'memory',
    person_profiles: 'never',
  });
}

function startWhenIdle(): void {
  if ('requestIdleCallback' in globalThis) {
    globalThis.requestIdleCallback(() => {
      void startRecording();
    });
    return;
  }
  globalThis.setTimeout(() => {
    void startRecording();
  }, IDLE_FALLBACK_DELAY_IN_MILLISECONDS);
}

if (optionsText != null) {
  globalThis.addEventListener('load', startWhenIdle, { once: true });
}
