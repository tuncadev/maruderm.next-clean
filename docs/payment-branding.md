# Card acceptance logos

The shared `PaymentBrands` component displays the unmodified official Mastercard
Symbol and the Visa Blue brand mark. It is used below the footer social links and
inside the available online card payment option at checkout. Bank transfers and
cash on delivery do not receive card logos.

Artwork sources:

- Mastercard: https://www.mastercard.com/brandcenter/en/download-artwork
  (`mc_symbol_SVG.zip`, `Artwork/ma_symbol.svg`; stored as `public/payment/mastercard.svg`).
- Visa: https://corporate.visa.com/content/dam/VCOM/corporate/about-visa/images/visa-brandmark-blue-1960x622.png
  (the file supplied by NovaPay; stored as `public/payment/visa.png`).

Guidelines checked on 2026-10-28:

- https://www.mastercard.com/brandcenter/us/en/brand-requirements/mastercard.html
  requires full color, unchanged artwork, clear space of at least one quarter of
  a circle's width, and comparable prominence with other acceptance marks.
- https://brand.visa.com/d/jRrXyxW9FN93/master-brand#/how-we-look/brand-mark
  specifies a minimum digital mark height of 23px, minimum clear space of 0.25x,
  recommended clear space of 0.5x, and blue/white primary colorways.

Both marks sit on equal white backgrounds. Visa originally rendered at about 24px high with
at least 0.5x clear space; the Mastercard SVG preserves its built-in clear space.
Do not crop the SVG, recolor either mark, stretch the images, or remove this
spacing when changing their presentation. The accessible group label supports
Ukrainian and Russian; brand names remain unchanged.

Size change (owner request 2026-10-30): every mark box was halved to 56x32px
(Mastercard 38px wide, Visa 37px wide, about 12px high). This is below Visa's
23px digital minimum noted above; the owner chose the smaller size.

Checkout lists HUTKO, NovaPay, bank transfer, then cash on delivery. Both online
methods are titled "Онлайн карткою" (ru "Онлайн картой") with the provider mark
beside the title, Mastercard and Visa below, and the provider's colors on the
card (HUTKO #e40b2d, NovaPay #690dd3). Provider marks: `hutko` (HUTKO logo from the hutko-payment plugin, stored as
`public/payment/hutko.png`) and `novapay-gateway` (NovaPay logo from the
official NovaPay WooCommerce plugin, stored as `public/payment/novapay.svg`).
The footer shows the card marks only.
