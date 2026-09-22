# Cookie consent recommendations

Status: implementation proposal based on the storefront audit completed 2026-09-01. This is technical guidance, not a substitute for review by Ukrainian/EU privacy counsel.

## Executive recommendation

Implement a small first-party consent manager in Next.js before adding analytics, advertising pixels, embedded media, or Mailchimp tracking. Keep checkout, authentication, security, and cart cookies in a `necessary` category that is always enabled. Do not load any optional script or write optional storage until the visitor has actively selected its category.

The first banner layer should offer equally clear actions:

- `Прийняти всі`
- `Відхилити необов’язкові`
- `Налаштувати`

Do not use preselected optional categories, implied consent from scrolling/continued browsing, or a visually hidden reject action. Add a permanent `Налаштування cookie` link in the footer so consent is as easy to withdraw or change as it is to grant.

## Current storefront inventory

| Storage | Lifetime | Current purpose | Proposed category | Consent required before use? |
| --- | ---: | --- | --- | --- |
| `maruderm_session` cookie | 30 days | Encrypted authenticated customer session | Necessary | No; disclose it |
| `maruderm_cart_token` cookie | 14 days | WooCommerce cart continuity | Necessary | No; disclose it |
| `maruderm_cart_nonce` cookie | 14 days | WooCommerce Store API cart security | Necessary | No; disclose it |
| `maruderm-wishlist` local storage | Until cleared | Guest wishlist explicitly requested by the visitor | Functional | Prefer a separate functional choice; it can also be treated as requested functionality after a documented legal review |
| `maruderm-recently-viewed` local storage | Until cleared; maximum 8 product IDs | Personalised recently viewed products | Functional/personalisation | Yes under the conservative EU-ready design |

No Google Analytics, Google Tag Manager, Meta Pixel, Hotjar, Clarity, or other optional tracking script is currently present in the Next.js source. The active WordPress Mailchimp plugin contains optional Mailchimp tracking capability, but that code is not currently loaded by the Next frontend.

The audit covers application-owned source. Before production launch, also inspect response headers and browser storage on the deployed domain because the hosting proxy, payment provider, WordPress endpoints, or future third-party embeds may add storage not visible in this repository.

## Consent categories

### Necessary — always active

Use only for functions the visitor requests or that are essential for security and commerce: login session, cart continuity, checkout, fraud/security controls, load balancing, and the visitor's saved consent choice. Explain these items in the cookie policy even where opt-in is not required.

### Functional — off by default in the conservative design

Use for guest wishlist, recently viewed products, language or display preferences, and similar convenience features. If a visitor rejects this category, the site must still support catalog browsing, cart, checkout, and account functions. A user action that explicitly requests a feature may justify feature-specific storage, but this should be documented and reviewed rather than assumed.

### Analytics — off until opt-in

Reserve for aggregate traffic and performance measurement. No analytics tool is installed today. If one is added, its script must be conditionally injected only after analytics consent, and revocation must prevent future events and clear known first-party analytics identifiers where feasible.

### Marketing — off until opt-in

Reserve for advertising pixels, remarketing, cross-site profiling, and Mailchimp site tracking. Newsletter email consent is separate from cookie consent: submitting an email may authorize the requested mailing workflow, but must not automatically authorize tracking or advertising storage.

## Required interaction and behavior

1. On the first visit, render the banner without setting optional storage.
2. `Відхилити необов’язкові` must be available on the first layer and comparable in prominence to `Прийняти всі`.
3. `Налаштувати` opens category controls. Necessary is locked on; every optional category starts off.
4. Save a versioned consent record containing category choices and a timestamp. Do not store an IP address or other unnecessary identifier in the browser record.
5. Keep a server-side audit record only if the business needs demonstrable consent; minimise it and define a retention period. A versioned first-party consent cookie is enough for frontend enforcement but is not a complete legal evidence system by itself.
6. Re-request consent when purposes/vendors materially change or the policy version changes. Otherwise, use a documented review interval rather than repeatedly interrupting visitors.
7. The footer settings link must reopen the preferences panel at any time. Withdrawal takes effect immediately for future optional processing.
8. The site remains usable when optional consent is rejected. Do not use a cookie wall.
9. Provide Ukrainian copy by default and match any additional storefront languages.
10. Ensure keyboard operation, visible focus, semantic buttons, a labelled dialog, focus containment, Escape behavior, and screen-reader announcements.

## Suggested technical design

Keep the implementation small and provider-neutral:

- `ConsentProvider`: client component exposing `status`, category choices, `acceptAll`, `rejectOptional`, `savePreferences`, and `openPreferences`.
- `ConsentBanner`: first-layer choices and link to the cookie policy.
- `ConsentPreferencesDialog`: granular category controls and vendor/purpose details.
- `consent.ts`: schema, policy version, cookie parsing/serialization, defaults, and expiry.
- `ConditionalScript`: renders a third-party script only when its category is granted.
- A footer `Налаштування cookie` button that calls `openPreferences`.

Store the preference in a first-party cookie such as `maruderm_consent` so Server Components can also avoid emitting optional scripts. Recommended attributes: `Secure`, `SameSite=Lax`, `Path=/`, and a documented lifetime such as 180 days. It does not need to be `HttpOnly` because the client UI must read and update it; therefore it must contain choices only, never personal data or secrets.

Use a versioned, validated payload conceptually equivalent to:

```json
{
  "version": 1,
  "necessary": true,
  "functional": false,
  "analytics": false,
  "marketing": false,
  "updatedAt": "2026-09-01T00:00:00.000Z"
}
```

Enforcement must happen at the storage/script boundary, not merely in the banner. In this project that means:

- Keep the three server cookies available as necessary storage.
- Delay reads and writes to `maruderm-recently-viewed` until functional consent exists.
- Decide whether guest wishlist storage is treated as explicit user-requested functionality or is consent-gated; document the decision in the policy and code.
- Never render analytics or marketing scripts when consent is absent, rejected, invalid, or from an older policy version.
- On functional withdrawal, stop future writes and offer to clear wishlist/recently-viewed data; automatically clear it if product requirements permit.

## Cookie policy content

Create a public cookie policy linked from the banner and footer. For every cookie or similar technology, state:

- exact name and provider;
- purpose and category;
- first-party or third-party status;
- data involved;
- expiry/retention;
- recipients or international transfers, if any;
- how to change or withdraw consent;
- policy owner/contact and last-updated date.

Keep the cookie policy separate from, but linked to, the privacy policy. The privacy policy should explain the lawful basis and personal-data processing behind account, checkout, newsletter, analytics, and marketing activities.

## Newsletter interaction

The footer subscription form is currently UI-only: it has no action, handler, REST request, server action, database write, success state, or error state.

WordPress already has `Mailchimp for WordPress` active. Its API connection succeeds and one Mailchimp audience is available, so that integration is the preferred subscriber destination. Three published WordPress Mailchimp forms exist and have double opt-in enabled, but the audited form objects currently return no selected audiences; they should not be treated as a proven working endpoint.

Recommended wiring:

1. Confirm the intended Mailchimp audience and configure it in WordPress.
2. Add a narrow custom WordPress REST endpoint in the existing headless integration plugin. It should validate and normalise email, require explicit marketing consent, apply rate limiting and anti-bot protection, subscribe through the existing Mailchimp service, and return stable machine-readable success/error codes.
3. Call that endpoint from a Next.js Server Action so Mailchimp credentials never reach the browser.
4. Keep double opt-in enabled. Store/send the consent source, policy version, timestamp, and locale where Mailchimp supports those fields/tags.
5. Add accessible pending, success, invalid-email, already-subscribed, rate-limited, and general error states to the footer.
6. Link the form to the privacy policy. Do not couple email subscription to analytics/marketing-cookie consent.

A separate local subscriber table is not recommended unless the business explicitly needs its own CRM/audit ledger. Mailchimp should remain the subscriber system of record, while WordPress provides the controlled headless bridge.

## Suggested delivery sequence

1. Publish/update privacy and cookie policy content and confirm the data controller/contact details.
2. Implement the consent model, banner, settings dialog, and footer settings link.
3. Gate current functional storage and add automated unit tests for default, accept, reject, version mismatch, and withdrawal states.
4. Configure the intended Mailchimp audience and implement/test the WordPress subscription endpoint.
5. Wire the footer form through a Next Server Action with consent copy and UI states.
6. Audit the deployed site using a clean browser profile before and after every consent choice.
7. Add analytics or advertising only after its vendor, purpose, retention, transfers, and consent behavior are documented.

## Acceptance checklist

- No optional cookie, local-storage item, pixel, or request is created before opt-in.
- Rejecting optional storage is one click from the first layer.
- Optional toggles are off by default.
- Accept and reject controls use neutral, comparable presentation.
- Consent can be reopened and changed from every page.
- Cart, checkout, login, and security continue working after rejection.
- Third-party scripts are blocked at render/load time, not only described by the banner.
- Consent choices survive navigation and are invalidated when the policy version changes.
- The cookie table matches a production browser/network audit.
- Newsletter submission reaches the selected Mailchimp audience and double opt-in is verified end-to-end.

## Primary references

- [Law of Ukraine “On Personal Data Protection”](https://zakon.rada.gov.ua/laws/show/2297-17): consent must be voluntary and informed for a formulated processing purpose; electronic-commerce consent may be recorded through an affirmative checkbox before processing begins.
- [EU ePrivacy Directive, Article 5(3)](https://eur-lex.europa.eu/eli/dir/2002/58/art_5/par_3/oj/eng): storing or accessing information on a visitor's device generally requires clear information and consent, except where strictly necessary for transmission or a service explicitly requested by the user.
- [EDPB Cookie Banner Taskforce report](https://www.edpb.europa.eu/system/files/2023-01/edpb_20230118_report_cookie_banner_taskforce_en.pdf): optional storage must not be set before a positive action; pre-ticked choices and designs that push acceptance do not provide valid consent; a clear reject route is expected.
- [ICO cookies and similar technologies guidance](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies/): a practical regulator checklist for inventory, purposes, duration, strictly necessary commerce cookies, active consent, and consent records.

