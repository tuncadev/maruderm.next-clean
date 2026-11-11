# T09: search-bot access through hosting controls

Inspection: 10 November 2026. Card: https://app.clickup.com/t/1ampw4u5wza.
Status: **Done on explicit owner approval, 10 November 2026**.
The owner accepted the delivered diagnostic result and the documented limitation
that fresh genuine-IP crawler retrieval had not yet been observed. The card's
Done status and appended approval/completion evidence were verified remotely.
Only the two approved hosting bot rules differ from the captured before-state.
No application, CDN, robots, or database settings were changed.

## Finding

The initial production robots file permitted public crawling, but the hosting
layer denied AI search crawlers. The nginx access log for 9 November contains genuine
OAI-SearchBot and PerplexityBot requests with HTTP 403. Both source addresses match
their respective official published crawler ranges downloaded on 10 November.
The initial provider API read independently reported both bot rules as `deny`
(also their provider defaults). The approved change and successful follow-up are
recorded below. A robots-only change could not remove this hosting block.

| Crawler | Verified requests | HTTP responses | Product/category responses |
| --- | ---: | --- | --- |
| Googlebot | 116 | 100 × 200, 13 × 308, 3 × 301 | 52 × 200, 7 × 308 |
| Bingbot | 24 | 21 × 200, 2 × 308, 1 × 500 | 4 × 200 |
| OAI-SearchBot | 1 | 403 on `/robots.txt` | None observed |
| GPTBot | 1 | 403 on `/sitemap.xml` | None observed |
| PerplexityBot | 1 | 403 on `/robots.txt` | None observed |

Two additional Bingbot user-agent claims failed IP verification and are excluded.
The Bingbot 500 was on `/catalog` at 21:52:21 +0200; this is a separate observed
availability failure, with no root cause established here. Bot-rule changes do
not resolve application 500s.

## Evidence and method

See `t09-search-bot-access-evidence.json` for timestamps, bot IPs, matching CIDRs,
official feed snapshots/hashes, sanitized request samples, provider rule snapshots,
and ordinary-client HTTP checks. Raw customer traffic, referers, query strings,
credentials and signed download links are excluded from the deliverable.

The existing project API credential retrieved the gzip nginx log using the
provider-documented read operation `hosting/log/web/nginx`, for `host_id=3422002`
and date `2026-11-09`. The log contains 2,656 lines. The provider's main-settings
read confirms that this host ID identifies `www.maruderm.com.ua`, with a Node.js
backend. Read-only bot-list and security-settings calls supplied the current
configuration. SSH alias `citymody` confirmed hostname
`business-138.default-host.net` and the deployed release at
`/home/citymody/maruderm.com.ua/www/current`; the Node runtime log was empty.

Only requests whose user agent identifies the bot **and** whose client IP falls
inside that bot's official published ranges are counted as verified. The feed
snapshots were fetched after the log date; they support current range membership,
not independent proof of historical address ownership. A spoofed user agent from
an ordinary client is not counted as crawler evidence. Logs prove response status,
not the exact HTML bytes delivered to each historical bot request.

DNS resolved the public hostname to `185.68.16.49` and authoritative nameservers
to `a.ns.express`, `b.ns.works`, and `c.ns.gold`. The provider reports no detected
filtering provider (`provider_name=null`). These observations do not prove that
no other edge control exists; no separate CDN control-plane access was established.
The verified provider Deny rules are sufficient to establish the current blocker.

## Public HTML and private routes

Eight sequential, unauthenticated HTTP GETs used an explicitly ordinary diagnostic
client. These targeted checks are necessary for T09's consequential hosting/access
acceptance, not visual QA. No browser, login, order, payment, or authenticated
customer-data check was performed.

- The sampled canonical product and category URLs returned HTTP 200 HTML,
  matching canonical links and `index, follow`, without detected challenge markers.
  Both paths also appear in verified Googlebot HTTP 200 log entries; the sampled
  product's bot entry and the Bingbot product sample are recorded in the evidence.
- `/robots.txt` returned HTTP 200 and the existing wildcard policy. No explicit
  OAI-SearchBot allow stanza is needed while the wildcard already permits it.
- `/account` returned a streamed login redirect with `noindex, follow`; its initial
  HTTP status was 200. The source checks the current session before dashboard reads.
- `/cart` and `/checkout` returned HTTP 200 with `noindex, follow`. These are public
  commerce shells, not authenticated pages. Both remain disallowed to crawlers.
- GET `/api/payment/hutko/callback` returned 405; its route only exports POST.
  GET `/api/search` without a search term returned public JSON (200). APIs are not
  uniformly private; robots exclusions are not authentication or authorization.
- Existing account/API/cart/checkout robots exclusions (including Russian paths)
  remain intact. No private-route, signature, session, firewall, blacklist, country,
  rate-limit, or under-attack control was changed. These samples are not a security
  audit of every API or authenticated commerce operation.

## Reviewable remediation and owner choice

The owner explicitly authorized: “Yes, enable OAI-SearchBot and PerplexityBot,
retain load protections, and keep GPTBot training blocked.” The following scope
was approved; execution and verification follow below:

1. For **only `www.maruderm.com.ua` (host 3422002)**, remove the Deny rule for
   **OAI-SearchBot (bot 98)** and **PerplexityBot (bot 140)** using the provider's
   option that permits access while retaining restrictions during elevated load.
   Confirm the API enum/payload in current authenticated provider documentation
   before a write, or use the exact named panel option. Do not use the broader
   Always allow option, global IP whitelists, account-wide rules or reset defaults.
2. Keep GPTBot training access blocked unless the owner independently chooses
   otherwise. Public robots currently permits it by wildcard while an observed
   genuine training request received 403; this discrepancy is documented, not
   silently converted into a new owner policy. An explicit robots training opt-out
   can be authored separately once the owner chooses that policy.
3. Do not modify bot 85 (`ChatGPT Bot`) or 170 (`ChatGPT User`): their provider
   descriptions overlap, and neither is a verified GPTBot mapping. Do not infer
   training identity from a loosely named hosting rule.
4. Capture and compare the complete bot/security configuration immediately before
   and after the approved narrow write. Abort on unrelated concurrent changes or
   uncertain results. Rollback means restoring only the two changed rules to Deny,
   preserving every unrelated rule; no automatic production rollback is authorized.
5. Recheck public HTML and private-route behavior. Ordinary-client/user-agent
   diagnostics can test rule propagation, but final acceptance still needs fresh
   genuine-IP search-bot requests with successful public-page responses. Do not
   claim success merely because settings read back or a spoofed UA gets 200.

### Execution and recovery

The site identity and complete current bot/main/security settings were captured
immediately before the write. The observed API rule values are `allow`, `deny`
and `none`; in combination with the provider's three documented choices, `none`
maps to normal permission retaining load/security restrictions. This mapping was
inferred from live values and provider documentation rather than an authenticated
API-schema enumeration. The broader `allow` bypass was not used.

The first API call used a sparse PHP form-array map containing only bots 98 and
140. **This was an implementation mistake:** the provider replaces its entire
bot-rule set and treats omitted entries as Deny. Read-back detected unintended
changes. With no intervening changes to that state, a corrective write sent the
complete captured rule map plus only the two approved changes. Final read-back
verified all 384 unrelated bot rules match their original values, and all main
and security settings are identical. The owner was notified during the recovery.

Final intended changes on host 3422002:

| Bot | Before | Verified after |
| --- | --- | --- |
| OAI-SearchBot, 98 | `deny` | `none` (retains load restrictions) |
| PerplexityBot, 140 | `deny` | `none` (retains load restrictions) |

Diagnostic GETs before the change confirmed GPTBot, OAI-SearchBot and
PerplexityBot were blocked with 403. Early post-change checks through
18:02:58 UTC still returned 403 on robots, product and category paths for all three
diagnostic user agents. The two approved permissions remained `none` in provider
read-back. The later successful follow-up below supersedes that access result.
These diagnostic user agents do not constitute genuine crawler identity.

The current-day access log contained 3,655 lines at the first follow-up, with 62 verified
crawler requests before the corrective write and **zero verified crawler requests
after it**. No genuine post-change OAI-SearchBot/PerplexityBot content retrieval can
be certified yet. This is an explicit acceptance limit, not a passed crawler check.

Eight ordinary-client GETs after the change retained the prior public/private
behavior described above. The robots response body hash is unchanged. The complete
final bot-rule map and the separate security-settings read-back match the desired
before-state plus only the two authorized changes.

GPTBot training policy is now explicitly owner-decided: keep it blocked. Its
provider rule mapping remains ambiguous, so no ambiguously named bot entry was
changed. An actual GPTBot-user-agent diagnostic must remain 403 after propagation;
the source robots wildcard policy remains as originally deployed. No application
deployment is authorized by this hosting-settings instruction.

At this execution stage the task remained In progress pending successful
post-change genuine-IP search crawler retrieval. The later owner acceptance above
closes the delivered work with that limitation preserved. No push, merge or
application deployment was performed.

## Dependencies and validation limits

T02 (`1ampw4u5wz0`) was reread remotely and is Done with owner approval, but its
record states that it was not published. Production still runs
`9e04c6e48ff55ff5c2fc0a1f96c3060f05216382`. This investigation does not certify
T02's new routing behavior in production or authorize its deployment.

This is a research/evidence change only; no application build is needed. The
initial plan mentioned a build before the claimed scope was known. No source code
was changed. No indexing, citation, full-site reachability or future crawler
availability guarantee is made. A successful robots fetch alone does not establish
successful canonical product/category retrieval by an AI search crawler.

Inspection lesson: the nginx endpoint returns gzip bytes as `application/octet-stream`.
Persist the response independently of JSON parsing before consuming it. An initial
diagnostic saved responses only in its JSON branch, so its follow-up read failed;
the read-only download was repeated with compression handling. Keep shape summaries
bounded: the bot list is a dictionary containing hundreds of entries.

Mutation lesson: `hosting/virtual/access/bots/update` replaces the complete rule
set. Never submit a sparse map. Capture and compare the full keyed map, submit the
full desired map with only authorized differences, and verify every unrelated
entry. Temporary files requiring custom open permissions use built-in `open`,
not `Path.open(opener=...)` (unsupported and caught before any mutation).

## Follow-up: remaining 403s resolved without another settings change

At the owner's request to diagnose the remaining failures, bounded user-agent
checks first established that ordinary access and existing load-restricted bots
were allowed, both approved search bots were now allowed, and GPTBot was still
blocked. A complete diagnostic rerun at **18:08:51 UTC / 20:08:51 Kyiv** confirmed:

| Diagnostic user agent | `/robots.txt` | Sample canonical product | Sample canonical category |
| --- | ---: | ---: | ---: |
| OAI-SearchBot | 200 | 200 HTML | 200 HTML |
| PerplexityBot | 200 | 200 HTML | 200 HTML |
| GPTBot | 403 | 403 | 403 |

The product/category responses retain matching canonical links and no detected
challenge markers. A further eight ordinary-client GETs preserved account login
redirection, cart/checkout noindex, callback GET 405, public search JSON and the
unchanged robots body.

**Cause assessment:** delayed activation of the hosting nginx rules is the
supported inference. The corrective full-map write completed at 17:59:23 UTC;
access was still denied at 18:02:58 and succeeded by 18:08:51. The actual activation
instant lies between those observations. No configuration write was made in this
follow-up. Exact provider reload/cache telemetry is unavailable, so neither an
exact propagation duration nor an internal nginx mechanism is asserted. No
additional bypass or change to retained security controls was needed.

Fresh provider reads again confirm the exact two approved `deny` → `none` changes,
all 384 unrelated bot rules matching the original snapshot, and identical main
and security settings. GPTBot's user-agent checks continue returning 403. The
provider's `allow` bypass, global whitelists and broader firewall changes were not
used. Existing `none` bots with successful traffic provide additional live evidence
that this mode permits ordinary requests under the retained controls.

The latest current-day log snapshot has 3,870 lines and still no verified crawler
requests after the corrective write (62 verified requests precede it). Thus the
reported **diagnostic 403 issue is resolved**, while T09's genuine-IP crawler
evidence remains unavailable at delivery. The owner subsequently approved the
delivered result and its limitation; the card was marked Done without asserting
that a genuine crawler revisit occurred. These HTTP checks do not simulate elevated load or
prove future crawler visits; load protections are verified through preserved
configuration. No application source changes, build or deployment were necessary.

Operational lesson: allow for delayed provider rule activation and timestamp each
observation. Re-read the unchanged desired configuration before considering another
mutation; a pending nginx refresh does not justify switching to Always allow or
disabling security protections.

## Primary guidance reviewed

- [OpenAI crawlers](https://developers.openai.com/api/docs/bots): search and training
  controls are independent; verify using each bot's own published IP ranges.
- [Google request verification](https://developers.google.com/crawling/docs/crawlers-fetchers/verify-google-requests):
  published IP matching or reverse/forward DNS verification.
- [Bingbot official IP feed](https://www.bing.com/toolbox/bingbot.json).
- [Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers):
  search role and combined user-agent/IP verification.
- [Provider access logs](https://www.ukraine.com.ua/wiki/hosting/sites/my-sites/access-log/).
- [Provider bot protection](https://www.ukraine.com.ua/wiki/hosting/sites/my-sites/protection/bots/):
  UA-based Deny returns 403; the load-protected option retains other restrictions.
