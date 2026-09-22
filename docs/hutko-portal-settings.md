# Hutko portal settings

Use these values after the matching Next and WordPress changes are deployed.

| Setting | Value |
| --- | --- |
| Checkout language priority | Cookie / API language |
| Client fee | `0.01` |
| Save card | Disabled unless recurrent customer charges are intentionally enabled |
| Default order lifetime | `36000` seconds |
| Pre-authorisation | Disabled unless manual capture is intentionally adopted |
| Redirect method | `GET` |
| T&C URL | `https://www.maruderm.com.ua/umovy-ta-konfidentsiinist` |
| Success URL | `https://www.maruderm.com.ua/checkout/payment/success` |
| Decline URL | `https://www.maruderm.com.ua/checkout/payment/declined` |
| Subscription callback URL | `https://www.maruderm.com.ua/api/payment/hutko/subscription` |
| Server Callback URL | `https://www.maruderm.com.ua/api/payment/hutko/callback` |
| Chargeback Callback URL | `https://www.maruderm.com.ua/api/payment/hutko/chargeback` |

The three callback routes forward the raw request body and content type to the installed WooCommerce Hutko gateway callback. The gateway remains responsible for signature validation, transaction matching, per-order locking, idempotency, and WooCommerce status changes.

Do not configure the callback routes before deployment: undeployed routes return `404` and payment state would not synchronize.
