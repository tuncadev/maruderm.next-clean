This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# Maruderm Next.js storefront

## Production deployment

Production deploys automatically from the private GitHub repository when a commit is pushed to `master`.

1. Make and validate changes locally.
2. Commit the intended files to `master`.
3. Push `master` to `origin`.
4. GitHub Actions runs TypeScript, ESLint, and the production build.
5. A standalone release is uploaded to a commit-addressed directory on `citymody` hosting.
6. The `www/current` symlink is switched atomically and Ukraine.com.ua restarts the managed Node.js process.
7. The workflow verifies `https://www.maruderm.com.ua/`; a failed health check restores the prior release before reporting failure.

The production runtime environment remains server-side at `maruderm.com.ua/shared/.env.production` and is not stored in Git or GitHub Actions. Deployment credentials and the provider API token are encrypted GitHub Actions secrets.

## Customer-facing error messaging

Unexpected failures use the Ukrainian/Russian copy in `src/lib/storefrontError.ts`
and `RecoveryMessage`, with an explicit full-page reload button. Never render
exception messages, stacks, React codes, server payloads, or digests to customers.

- `app/error.tsx` handles page and nested-layout rendering failures.
- `app/global-error.tsx` handles root-layout failures without depending on the
  layout, translation provider, backend, or global stylesheet. It selects the
  language from the browser URL after hydration (Ukrainian on the server).
- Cart, checkout submission, and Nova Poshta lookup failures show the same recovery
  UI inline. Event handlers and asynchronous callbacks need explicit handling;
  route error boundaries do not catch every asynchronous failure.
- Keep authored validation messages (required fields, unavailable delivery/payment)
  specific and actionable. Use generic recovery copy only for unexpected failures.
- Reload only on a customer click; never automatically repeat an order or payment
  because a network request failed. Backend exceptions remain in server logs.

This UI requires the application to load; hosting outages or JavaScript blocked
before initialization need a separate infrastructure-level fallback.
