# Conversion

Cloudflare Web Analytics counts the visits and the checkout platform counts the sales. The conversion rate for a period is the platform sales with `src=site` or the `src` of a campaign divided by the Web Analytics visits for the same dates.

## Where a sale came from

Every buy button sends `src=site` to the checkout, so the platform can tell the sales that came through the site. A visit that arrives with its own `src` sends that one instead.

The buy buttons also pass along these names when the visit arrives with them.

- `fbclid`
- `gclid`
- `utm_campaign`
- `utm_content`
- `utm_medium`
- `utm_source`
- `utm_term`

The UTM names make a shared link such as `/?utm_source=instagram` show up by name in the sales report. The click ids let the Meta and Google pixels on the checkout credit the sale to the ad that brought the visit.

`src/scripts/checkout-links.ts` keeps the `src` and the UTM names in `sessionStorage` until the tab closes, so they survive a visit to the privacy page. A link with a new campaign replaces the whole saved one. The click ids are not kept, and `sck` is not read from the visit, since the store fills it with its own random code.

## Ad pixel

The store sends events to the ad pixel only when a build sets `META_PIXEL_ENABLED` to `on` and `META_PIXEL_ID` to the pixel id. The id stays out of the repository, and the switch stays off until that build.

The pixel starts on load, once per page, unless the saved cookie choice is refused. The script sits in the head, so it looks up the store only when it reports on it.

| Event            | When it goes out                                        |
| ---------------- | ------------------------------------------------------- |
| `BuyButtonClick` | A buy button is clicked                                 |
| `OpenSample`     | A page is zoomed                                        |
| `PageView`       | The pixel starts                                        |
| `ViewContent`    | The page has been read                                  |
| `ViewOffer`      | The top of the offer reaches the middle of the screen   |
| `ViewSamples`    | The top of the samples reaches the middle of the screen |

`BuyButtonClick` and `OpenSample` carry the part of the page they happened in, from the `data-checkout-location` of the nearest section, with the names in `source/checkout-location.ts`. The checkout reports `InitiateCheckout` and `Purchase` itself, so the store never sends them.

The cookie notice changes what the pixel does.

- Accepting does not send the store events again
- Refusing stops later events on that page, drops the ones still queued, and keeps the pixel from starting on the next load
- Refusing in another tab counts too, even while the page loads

## Visits

The Web Analytics site token lives in `source/web-analytics.ts`. In the Cloudflare dashboard, open Web Analytics, add the production domain `natalcolorido.com.br`, and copy the value of `token` from the snippet. The token is public, since every visitor's browser reads it. The beacon is added only when Workers Builds builds `main`, so local runs, tests, and Previews never count as visits.

Leave the automatic setup of Web Analytics off for the zone. With it on, Cloudflare injects a second beacon with its own token into every page, so each visit is counted twice, in two Web Analytics sites.

Visits that did not end in a sale are the Web Analytics visits minus the platform sales with `src=site` or the `src` of a campaign for the same dates.

Web Analytics counts visits, not people, because it sets no cookie, so a person who comes back twice counts twice. Visitors who reach the checkout and leave without paying show up on the checkout platform, not in Web Analytics.

## Recordings

PostHog records how visitors move through the page, with clicks, scrolling, and heatmaps, so a drop before the buy button can be watched instead of guessed. The game page has no recorder.

`source/session-replay.ts` holds the project key and the API host. The recorder loads only when all of these hold.

- The key is set
- The visitor has accepted the cookie notice
- Workers Builds builds `main`

It keeps its state in memory, so nothing is stored on the visitor's device, and typed fields stay masked. Surveys are off, since the site has none, so the browser skips their 53 KiB script.

Cookieless mode is off on purpose, because the PostHog SDK refuses to record a session in that mode. When the recorder is active, the privacy policy adds a topic that says so.

## Clicks toward the checkout

With the same consent, PostHog also counts the clicks toward the checkout. A click on any buy link that leads there sends one `checkout_clicked`, by mouse, by keyboard, or with a middle or modified click that opens a new tab. The event means a click toward the checkout, not an opened checkout or a sale.

It carries `checkout_location`, the `data-checkout-location` of the part of the page around the link, such as `header`, `hero`, `mobile-bar`, or `offer`, and `other` outside them. It also carries `utm_campaign` and `utm_content` when the visit arrived with them, read from the buy link that already passes them to the checkout.

`source/checkout-click.ts` builds the event, and `src/scripts/checkout-click.ts` listens to the clicks from the moment the page runs. The script reads the saved cookie choice on every click, so nothing is sent before the visitor accepts, after a refusal, or once the saved choice is no longer accepted. The link works the same in every case.

A double click counts once. A long press that opens a new tab on a phone fires no click, so it is not counted.

### A click before PostHog starts

PostHog starts only after the page has loaded and the browser is idle. Safari has no idle callback, so it waits two more seconds, and every browser on the iPhone uses Safari, including the Instagram one. A tap in those first seconds used to be lost, while the `$pageview` and `$pageleave` of the same visit still arrived.

Now that click leaves through `earlyCheckoutClickBeacon`, a `sendBeacon` straight to the capture endpoint of PostHog in the format the SDK itself uses. It carries the UTM fields, `checkout_location`, the project key, and these details.

- The device, as `eventContext` in `source/event-context.ts` reads it
- The session id that PostHog then starts with, so the click and the pageview of the visit share one session
- The visitor id that PostHog then starts with, so the click and the rest of the visit share one person

The session id is a UUID version 7 that `sessionIdentifierAt` in `source/session-replay.ts` makes and `posthog.init` receives as `bootstrap.sessionID`.

The device comes from the same functions of `@posthog/core` that the SDK uses. The package is pinned to the version `posthog-js` installs, so both read a device the same way. The event has these properties.

- `$browser`, `$browser_language`, and `$browser_language_prefix`
- `$device`, `$device_type`, `$os`, and `$os_version`
- `$host`, `$pathname`, and `$raw_user_agent`
- `$lib` as `web`
- `$timezone`
- `$webview_app` and its version, such as Instagram
- The screen and viewport sizes

It leaves out these details.

- `$browser_version`, whose patterns would add weight to every page for a detail no report uses
- `$lib_version`, since the SDK did not build the event
- The window and pageview ids that only the SDK knows

### A click after PostHog starts

Once PostHog runs, the click leaves through PostHog with `sendBeacon`. `withoutPrivateCheckoutDetails` keeps only the properties above and the technical ones PostHog needs. It drops the page address, the referrer, click ids such as `fbclid`, the other UTM fields, and person properties.

Each click takes one of these paths, never both, and neither makes the link wait.

### Checking the event

To check it, open PostHog, go to Activity, and filter by the event `checkout_clicked`.

To test it in production, open the store on a phone with a test `utm_campaign` and `utm_content`, accept the cookie notice, tap a buy button at once, and close the checkout without paying. Activity then shows one `checkout_clicked` with those values, the `checkout_location` of the button, and the device, next to the `$pageview` of the visit.

A click that came before PostHog started has `$lib` but no `$lib_version`. Its `$session_id` is the one of the `$pageview` when PostHog started while the checkout opened.

A Trends insight broken down by `utm_content` shows the clicks per ad, and a funnel from `$pageview` to `checkout_clicked` shows the share of visits that click to buy.

### Turning PostHog on

Create a PostHog project, enable session replay, turn on Discard client IP data under Settings, Privacy, and paste the project key into `source/session-replay.ts`. Use `https://eu.i.posthog.com` as the API host for an EU project.
