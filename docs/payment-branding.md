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

Both marks sit on equal white backgrounds. Visa renders at about 24px high with
at least 0.5x clear space; the Mastercard SVG preserves its built-in clear space.
Do not crop the SVG, recolor either mark, stretch the images, or remove this
spacing when changing their presentation. The accessible group label supports
Ukrainian and Russian; brand names remain unchanged.

These are card acceptance marks. Adding them does not enable NovaPay or change
the existing Hutko payment integration.
