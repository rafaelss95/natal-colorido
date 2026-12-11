# Product requirements

## Summary

Natal Colorido sells a printable Christmas coloring book for children as a PDF. The site is one page in Brazilian Portuguese. It shows the pages, answers the usual questions, and sends the visitor to the Kirvano checkout. The Christmas price runs until December 24.

## Goal

Sell the book before Christmas. Success is the share of site visits that end in a sale, measured as described in [Conversion](conversion.md).

## Audience

Parents and relatives of children from 2 to 8 who want a cheap activity for the holidays that keeps the child away from the screen. Most visits are expected to come from links shared on WhatsApp and Instagram and to open on a phone, so the phone layout comes first.

## Product

- 48 coloring pages in one PDF, sized for A4 paper, with an Advent calendar, an artist certificate, and every page already colored as ideas
- Bonus: the same pages numbered for color by number, as a PDF to print and as a game in the browser
- The child colors on paper from any printer, or on a tablet or phone in a drawing app
- Three recurring characters: Santa (Crispim), the reindeer (Rubi), and the snowman
- R$ 14,97 until December 24, then R$ 19,90
- Kirvano sends an email with the access button, and the PDF stays in the buyer area with no time limit
- 7 day money back guarantee
- Pix, credit card, or boleto, as the checkout offers. Pix and card arrive right away, and a boleto takes up to 3 business days to clear
- One page is free to download from the exit offer

## Page

The sections run in this order.

1. Hero with the title, the price, and the buy button
2. Pages, a grid of three marked samples with zoom, a switch between line art and colored pages, and a card with the remaining page count and a buy button
3. Advent grid, one drawing a day for the 24 days of December
4. Who it is for
5. Offer with the details, the price, the buy button, and the guarantee and delivery notes
6. How it works, from buying to coloring
7. Questions about format, delivery, printing, tablets, apps, page count, access time, price, and the guarantee
8. Final call with the countdown to Christmas, the buy button, and a link to share the site on WhatsApp

## Requirements

### Buying

- The price and a buy button show before any scrolling, on phones and computers
- Every buy button leads to the same Kirvano checkout over https
- Phones keep a buy bar with the price at the bottom of the screen
- Every checkout link carries `src=site` and the campaign of the visit

### Trust

- Urgency comes only from the real December 24 deadline
- No invented reviews, ratings, buyer counts, or photos of children
- The guarantee and the instant delivery are stated next to the buy button
- Only the privacy page names Kirvano, since it says who handles the payment data

### Exit offer

- Only on a computer with a mouse, never on phones
- Only after five seconds on the page, when the mouse leaves through the top
- Once per visitor, and never after a click on buy or on the free page
- It offers the free page and a link back to the offer

### Quality

- Light and dark themes, following the device on the first visit and remembering the choice after
- Motion stops when the device asks for reduced motion
- Zero axe violations in both themes
- Lighthouse scores 100 for accessibility, best practices, and SEO, and performance stays at 90 or more in CI
- The first load stays under 28 requests and 550 KB, all from the site itself

## Out of scope

- Selling anything other than the book and its order bump
- Accounts, carts, or payments on the site itself, since Kirvano handles them

## Open items

- The real Kirvano checkout link, since the site still points to a placeholder
- The order bump, Christmas cards to color, set up in the Kirvano checkout
- Whether to collect leads with a free Kirvano product
- When to merge to `main` and publish
