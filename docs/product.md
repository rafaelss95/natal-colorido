# Product requirements

## Summary

Natal Colorido sells a printable Christmas coloring book for children as a PDF. The site is one page in Brazilian Portuguese. It shows the pages, answers the usual questions, and sends the visitor to the checkout platform. The Christmas price runs until December 24.

## Goal

Sell the book before Christmas. Success is the share of site visits that end in a sale, measured as described in [Conversion](conversion.md).

## Audience

Parents and relatives of children from 2 to 8 who want a cheap activity for the holidays that keeps the child away from the screen. Most visits are expected to come from links shared on WhatsApp and Instagram and to open on a phone, so the phone layout comes first.

## Product

- 48 drawings to paint in one PDF, sized for A4 paper, with an Advent calendar, an artist certificate, and every page already colored as ideas
- Bonus: the same pages numbered for color by number, as a PDF to print and as a game in the browser, both at a hidden address printed in the book
- The child colors on paper from any printer, or on a tablet or phone in a drawing app
- Three recurring characters: Santa (Crispim), the reindeer (Rubi), and the snowman
- R$ 14,97 until December 24, then R$ 29,90
- The Correio do Crispim, sold next to the book at the checkout as the order bump
- The checkout platform sends an email that leads the buyer to the book
- 7 day money back guarantee
- Pix or credit card, as the checkout offers. The email comes after the payment is confirmed and can take a few moments, so the copy never promises the book on the spot

## Page

The sections run in this order.

1. Hero with the title, the price, and the buy button
2. Drawings, a grid of marked samples with zoom, a switch between line art and colored pages that the zoom repeats, and a card with the remaining drawing count and a buy button. Visitors can download one free A4 drawing of Crispim without signing up. The sheet carries the address of the site and a QR code, so whoever sees it can find the shop
3. Who it is for
4. Bonus, the color by number game
5. Offer with the details, the price, the buy button, and the guarantee and delivery notes
6. Questions about format, delivery, printing, tablets, apps, what comes in the book, access time, price, and the guarantee
7. Final call with the steps from the order to the drawing, the buy button, and the links to share the site

The header links to the sections a visitor looks for: the drawings, the bonus, the book, and the questions. Who it is for and the final call are read on the way, so the header leaves them out.

## Words

The site counts the book in drawings, not in pages, since the PDF also holds the Advent calendar and the certificate. What the child does uses the verb pintar, as in pinte and pintado.

The verb colorir appears only in the product category, livro de colorir, which is the term people search for. The word colorido is the brand name and also names the colored version of the samples.

The product has one name for each job, and the copy does not call it produto digital or e-book.

- Livro alone names it once the context already says it is digital, and in the category livro de colorir
- Livro digital names it where the page sells it, in the buy buttons, the offer, and the price. It says what it is and that nothing comes by mail
- PDF names it where the copy talks about the file, as in getting it by e-mail, downloading, printing, or opening it in an app

The words comprar, compra, pagar, and pagamento stay out of the sales copy, which speaks of the book and of what the child does. They stay where the visitor asks about them or the law needs them: the price question and the privacy page. The price itself always shows.

The copy has one word for the child, the plain one, singular when one child paints and plural for an age. It does not say pequenos, since pequeno already describes the parts of a drawing, nor filho, since the buyer may be a grandparent, an aunt, or a teacher.

The case against the screen is against the endless video, never against the phone or the tablet, since the bonus game runs on both. A drawing has a start and an end, on paper and on the screen.

## Requirements

### Buying

- The price and a buy button show before any scrolling, on phones and computers
- Every buy button leads to the same checkout over https
- Phones keep a buy bar with the price at the bottom of the screen. Where the hero buy button does not fit on the first screen, the bar stays from the start, also with the cookie notice open, because it is the only buy button in sight
- Where that button fits, the bar comes once the button leaves the screen and goes only when the page is back at the top, so it does not come and go while the visitor scrolls
- The bar slides over the page, and an open cookie notice rises with it. The height of the page never changes, so nothing jumps
- Every checkout link carries the campaign of the visit, and `src=site` when the visit has no `src` of its own

### Trust

- Urgency comes only from the real December 24 deadline
- The guarantee and the delivery by email are stated next to the buy button
- No page names the payment platform, and the privacy page calls it a partner platform

### Exit offer

- Only on a computer with a mouse, never on phones
- Only after five seconds on the page, when the mouse leaves through the top
- Once per visitor, and never after a click on buy
- It shows a photo of a family painting a page of the book on its whole side, the countdown, one buy bar with the price attached to the foot of its text side, and a close button in the top corner. Escape or a click outside also closes it
- During the offer its text says what waiting costs: the price doubles on December 25. After the offer it speaks of the delivery by email and the number of drawings
- Typing `oferta` anywhere on the shop page opens it at once, even in production, without marking it as seen, so the owner can check it. Outside production the footer also has a button that opens it

### Quality

- Light and dark themes, following the device on the first visit and remembering the choice after
- Motion stops when the device asks for reduced motion
- Zero axe violations in both themes
- Lighthouse scores 100 for accessibility, best practices, and SEO, and performance stays at 90 or more in CI
- The first load stays inside the budget of requests and kilobytes in `toolkit.config.json`, all from the site itself

## Game

The game page lives at the address in `GAME_PATH` in `source/game-drawings.ts`. In production nothing on the site links to it, and only the numbered PDF prints it. Builds outside production, such as the previews, add a Jogo link to the shop footer so the game is easy to reach while testing.

The code in the address is random and stays fixed, since buyers keep the PDF.

The game is for whoever has the book. So no page offers to share it, and the game page does not offer the numbered PDF, which comes with the book.

- It uses the site header, with the logo leading back to the drawing list and the theme toggle
- The list shows every drawing with its level and color count, filters by level, and fills the last row with a card for the other level
- Started drawings come first with a continue badge, and finished drawings go last with a done badge
- A drawing opens in color by number mode, where tapping a striped part paints it, or in free mode, with every paint and an eraser
- Peek shows the finished drawing until the visitor goes back to painting or taps the drawing
- The end of a drawing says how many minutes it took
- Progress stays on the device, in local storage

## Out of scope

- Selling anything other than the book and its order bump
- Accounts, carts, or payments on the site itself, since the checkout platform handles them

## Open items

- Whether to collect leads with a free product on the checkout platform
