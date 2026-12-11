# Conversion

Cloudflare Web Analytics counts the visits and Kirvano counts the sales. Every buy button sends `src=site` to the checkout, so Kirvano can tell the sales that came through the site. When a visit arrives with `utm_campaign`, `utm_content`, `utm_medium`, `utm_source`, or `utm_term`, the buy buttons pass those along too, so a shared link such as `/?utm_source=instagram` shows up by name in the Kirvano sales report. The conversion rate for a period is the Kirvano sales with `src=site` divided by the Web Analytics visits for the same dates.

The Web Analytics site token lives in `source/web-analytics.ts`. In the Cloudflare dashboard, open Web Analytics, add the production domain `natalcolorido.com.br`, and copy the value of `token` from the snippet. The token is public, since every visitor's browser reads it. The beacon is added only when Workers Builds builds `main`, so local runs, tests, and Previews never count as visits.

Visits that did not end in a sale are the Web Analytics visits minus the Kirvano sales with `src=site` for the same dates. Web Analytics counts visits, not people, because it sets no cookie, so a person who comes back twice counts twice. Visitors who reach the checkout and leave without paying show up in Kirvano, not in Web Analytics.
