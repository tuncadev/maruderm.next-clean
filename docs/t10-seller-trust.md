# T10 seller identity and distributor evidence

Reviewed 10 November 2026. Card: https://app.clickup.com/t/1ampw4u5wzb.
Status: local implementation expanded after owner source agreement;
manufacturer-issued distributor evidence remains unavailable.

## Implemented locally

The footer now identifies the seller and its EDRPOU number, with Ukrainian and
Russian labels and a locale-aware link to the new /pro-prodavtsia seller page.
The homepage OnlineStore entity uses the same legalName and identifier.
Both reuse BANK_RECIPIENT in src/lib/bank-details.ts, explicitly client-approved
on 21 October 2026 (commit 282dcb6). This preserves its recorded single-source
decision and avoids translating the registered business name.

The owner replied "yes" to the factual-source request, agreeing use of the
existing public offer. This permits the seller page to distinguish the legal
and operating addresses and collect support and policy links. The page links
to the offer's distributor-status section, without asserting that it supplies
manufacturer-issued proof. Its AboutPage entity describes the same OnlineStore.
The page is linked in footer help and the sitemap; locale variants follow the
existing feature flag. Contact details and the full operating address are
shared by the page and schema through src/lib/seller.ts.

No new certification, manufacturer relationship, social profile, payment detail
or policy was introduced. The existing Ukrainian-only feature flag remains in
place. These changes are uncommitted because the full card remains blocked on
manufacturer evidence. A bare "yes" provides no manufacturer link/document and
does not resolve which of several social profiles is the seller's account.

## Inventory and source review

| Surface | Existing information | Finding |
| --- | --- | --- |
| Public offer, seller-information | ТОВ «ХЗЛ ГЛОБАЛ», EDRPOU 46338677, tax/VAT identifiers, legal and operating addresses, support contacts, seller website | Ukrainian production source returned HTTP 200 and the seller section was readable. Russian authored source contains equivalent details. This is the seller's own statement, not a registry verification. |
| Public offer, seller-status | Claims official importer/distributor status in Ukraine; describes seller and manufacturer responsibilities | Ukrainian production text was readable. No manufacturer-issued evidence is linked in that section. |
| Contacts | Phone +380639584050, info@hzlglobal.com, operating street address in Lymanka; returns require prior agreement | Russian authored source agrees with existing schema on phone, email and street-level address. Ukrainian route's initial main was a loading shell in the source read, so its full text was not independently verified. |
| Delivery/payment | Nova Poshta, order handling and carrier estimates, available checkout methods | Existing Russian authored page covers these subjects. No new promises or policy interpretation are needed. |
| Returns | Support process, damaged/incorrect goods, category and packaging limitations, agreed refund process | Existing Russian authored page covers these subjects. No replacement policy or legal conclusions were authored. |
| Bank details and checkout | Approved seller name, EDRPOU, bank/payment details | Name and EDRPOU agree with public offer. /rekvizyty is deliberately noindex/nofollow and outside sitemap; preserve this decision. |
| Homepage/layout metadata | Official-store wording | Existing claim; not independently substantiated by this review. |
| Homepage OnlineStore | Brand/store name, phone/email, Lymanka operating address, social sameAs | Local changes add approved name/EDRPOU and full operating office address from the agreed offer. The legal Odesa address and operating Lymanka address retain their distinct roles. |
| Footer | Backend-authored description and help/legal links; shared social list from seo.tsx | Local changes add seller identity and seller-page links independently of backend navigation. Backend footer payload was not separately inventoried. |
| Content routes | Six fixed informational slugs, plus separate bank-details route | Initial bounded route inventory found no dedicated about/brand slug. Public offer already supplies the seller/distributor narrative. New /pro-prodavtsia summarizes agreed facts and links to that narrative and policies. |

Public sources checked:

- https://www.maruderm.com.ua/public-offer#seller-information — seller's legal disclosure.
- https://www.maruderm.com.ua/public-offer#seller-status — seller's official-status claim.
- https://www.maruderm.com.ua/kontakty — support route; initial main loading-shell limitation above.
- https://hzlglobal.com/ — reachable HTTP 200; repeats official-distributor claim. Same organization asserting its status is not independent manufacturer confirmation.
- https://www.maruderm.com/ — reachable through search tool, but extracted content did not establish the Ukrainian distribution relationship.

Searches for manufacturer-domain Ukraine/distributor references and Maruderm/HZL
did not locate manufacturer-issued confirmation. Absence from these results
does not establish that no confirmation exists. A Kasta HZLCosm listing surfaced,
but marketplace seller copy was not accepted as proof of manufacturer authorization.

Social URLs currently shared between footer and schema:

- https://www.instagram.com/marudermua/
- https://www.tiktok.com/@maruderm
- https://www.facebook.com/profile.php?id=61593922139406

Ownership is unverified. In particular, a global brand account must not be
treated as the Ukrainian seller's sameAs solely because it shares the brand.
No social URL was changed on an assumption.

## Dependencies and remaining work

T04 (https://app.clickup.com/t/1ampw4u5wz2) was read remotely in Backlog,
list 1500520000134538, status To do. Owner deferred it until search/provider
properties are configured. No baseline or visibility improvement is claimed.

Before completing T10:

1. Completed: owner agreed the existing public offer as the factual source;
   its legal and operating details are reflected in the local seller page.
2. Obtain manufacturer-issued public confirmation or a document location and
   determine which evidence may be published. Do not publish private agreements.
3. Confirm ownership of each social profile and distinguish seller from brand.
4. Completed locally: new seller page with Ukrainian and Russian authored copy,
   metadata, structured data, footer links and sitemap discovery. Owner visual
   acceptance remains pending.
5. Review authoritative external profiles with confirmed ownership/access;
   no external profile edits or outreach were performed or implied by this review.
6. Original educational material and editorial references remain unearned;
   no fabricated endorsements, rankings or traffic measurements.

## Validation and preservation

NODE_USE_SYSTEM_CA=1 npm run build passed, including TypeScript and static page
generation. Owner handles visual acceptance; no agent browser/visual checks or
extra test suite was run. Required local Next.js JSON-LD and Link guides were
read. No push, merge, deployment or database synchronization occurred.

Branch: codex/t10-seller-trust, based on updated origin/master (9e04c6e).
Unrelated T09 tmp work remains in named stash
6d3d3ea065bd72e73ad9e2804fc1e8a9bdd29a26 on codex/t09-search-bot-access.
The ignored current-card receipt survived stashing.

Discovery lesson: directory inventories must precede path reads, including
social constants and versioned Next.js guides. Bound structured-content reads
to the relevant sections; dumping HTML-in-JSON or broad policy/log searches
truncates useful evidence.
