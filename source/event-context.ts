import {
  detectBrowser,
  detectDevice,
  detectDeviceType,
  detectOS,
  detectWebviewApp,
} from '@posthog/core/utils';

const LANGUAGE_SEPARATOR = '-';
const LIBRARY_NAME = 'web';
const MAXIMUM_USER_AGENT_LENGTH = 1000;
const TRUNCATED_USER_AGENT_LENGTH = 997;
const TRUNCATION_MARK = '...';
const browserOptions = { detectGoogleSearchApp: true } as const;

export function eventContext(reading: BrowserReading): EventContext {
  const { language, userAgent, vendor } = reading;
  const hints = { brave: reading.isBrave };
  const [operatingSystem, operatingSystemVersion] = detectOS(userAgent);
  const [webviewApp, webviewAppVersion] = detectWebviewApp(userAgent);
  const [languagePrefix] = language.split(LANGUAGE_SEPARATOR);
  const values = {
    $browser: detectBrowser(userAgent, vendor, hints, browserOptions),
    $browser_language: language,
    $browser_language_prefix: languagePrefix,
    $device: detectDevice(userAgent),
    $device_type: detectDeviceType(userAgent, {
      devicePixelRatio: reading.devicePixelRatio,
      maxTouchPoints: reading.touchPointCount,
      screenHeight: reading.screenHeight,
      screenWidth: reading.screenWidth,
      userAgentDataPlatform: reading.userAgentPlatform,
    }),
    $host: reading.host,
    $lib: LIBRARY_NAME,
    $os: operatingSystem,
    $os_version: operatingSystemVersion,
    $pathname: reading.pathname,
    $raw_user_agent: truncatedUserAgent(userAgent),
    $screen_height: reading.screenHeight,
    $screen_width: reading.screenWidth,
    $timezone: reading.timeZone,
    $viewport_height: reading.viewportHeight,
    $viewport_width: reading.viewportWidth,
    $webview_app: webviewApp,
    $webview_app_version: webviewAppVersion,
  };
  const context: Record<string, number | string> = {};
  for (const [name, value] of Object.entries(values)) {
    if (value == null || (typeof value === 'string' && value.length === 0)) {
      continue;
    }
    context[name] = value;
  }
  return context;
}

function truncatedUserAgent(userAgent: string): string {
  if (userAgent.length <= MAXIMUM_USER_AGENT_LENGTH) {
    return userAgent;
  }
  return `${userAgent.slice(0, TRUNCATED_USER_AGENT_LENGTH)}${TRUNCATION_MARK}`;
}

export type BrowserReading = {
  devicePixelRatio: number;
  host: string;
  isBrave: boolean;
  language: string;
  pathname: string;
  screenHeight: number;
  screenWidth: number;
  timeZone: string;
  touchPointCount: number;
  userAgent: string;
  userAgentPlatform: string;
  vendor: string;
  viewportHeight: number;
  viewportWidth: number;
};

export type EventContext = Readonly<Record<string, number | string>>;
