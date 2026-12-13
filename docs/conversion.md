# Conversion

Cloudflare Web Analytics counts the visits and the checkout platform counts the sales. Every buy button sends `src=site` to the checkout, so the platform can tell the sales that came through the site. When a visit arrives with `fbclid`, `gclid`, `utm_campaign`, `utm_content`, `utm_medium`, `utm_source`, or `utm_term`, the buy buttons pass those along too.

The click ids let the Meta and Google pixels on the checkout credit the sale to the ad that brought the visit. The store can also send a page view, but only when a build sets `META_PIXEL_ENABLED` to `on` and `META_PIXEL_ID` to the pixel id, and only after the visitor accepts the cookie banner. Refusing the banner sends no page view. The id stays out of the repository, and the switch stays off until that build. The UTM names make a shared link such as `/?utm_source=instagram` show up by name in its sales report. The conversion rate for a period is the platform sales with `src=site` divided by the Web Analytics visits for the same dates.

The Web Analytics site token lives in `source/web-analytics.ts`. In the Cloudflare dashboard, open Web Analytics, add the production domain `natalcolorido.com.br`, and copy the value of `token` from the snippet. The token is public, since every visitor's browser reads it. The beacon is added only when Workers Builds builds `main`, so local runs, tests, and Previews never count as visits.

Leave the automatic setup of Web Analytics off for the zone. With it on, Cloudflare injects a second beacon with its own token into every page, so each visit is counted twice, in two Web Analytics sites.

Visits that did not end in a sale are the Web Analytics visits minus the platform sales with `src=site` for the same dates. Web Analytics counts visits, not people, because it sets no cookie, so a person who comes back twice counts twice. Visitors who reach the checkout and leave without paying show up on the checkout platform, not in Web Analytics.

PostHog records how visitors move through the page, with clicks, scrolling, and heatmaps, so a drop before the buy button can be watched instead of guessed. `source/session-replay.ts` holds the project key and the API host, and the recorder loads only when Workers Builds builds `main`, the key is set, and the visitor has accepted the cookie banner. Refusing the banner does not start a recording. The game page has no recorder.

It keeps its state in memory, so nothing is stored on the visitor's device, and typed fields stay masked. Surveys are off, since the site has none, so the browser skips their 53 KiB script. Cookieless mode is off on purpose, because the PostHog SDK refuses to record a session in that mode. When it is active, the privacy policy adds a topic that says so.

To turn it on, create a PostHog project, enable session replay, turn on Discard client IP data under Settings, Privacy, and paste the project key into `source/session-replay.ts`. Use `https://eu.i.posthog.com` as the API host for an EU project.
