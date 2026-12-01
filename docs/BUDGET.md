# What it costs to run Shortlist: Task #6

> From the teammates' document "Shortlist — Task #5 Personas & Task #6 Budget" (@boyo,
> 30 Nov 2026). **Prices were checked by the team on 30 Nov 2026, in US dollars.** Prices and free
> plans change, so re-check the links before relying on them.

**Running Shortlist costs the team $0.** Every tool is on a free plan, and the three Claude Pro
subscriptions were already paid for before the project started.

| Tool | What we use it for | Who | Cost to the project | Pricing |
|---|---|---|---|---|
| GitHub (Free plan) | The repo, pull requests, reviews | Everyone | $0 | [github.com/pricing](https://github.com/pricing) |
| GitHub Pages | Hosting the public site | Rene | $0 for a public repo | [GitHub plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans) |
| GitHub Actions | The daily price fetcher (`.github/workflows/prices.yml`) | Automatic | $0: free for standard runners in public repos | [Actions billing](https://docs.github.com/en/billing/managing-billing-for-github-actions/about-billing-for-github-actions) |
| Merchant price data | Prices from independent Shopify and WooCommerce stores | Automatic | $0: public data, no key or sign-up | Decision [0003](decisions/0003-independent-merchant-price-data.md) |
| Python 3 | Runs the fetcher (standard library only) | Rene | $0 | [python.org](https://www.python.org/downloads/) |
| Claude Free | Research cards and writing | Avery, Robert, Raul | $0 | [claude.com/pricing](https://claude.com/pricing) |
| Claude Pro (includes Claude Code) | Building the site in Claude Code; research and writing | Rene, Camila, Bryce | $0 extra: already subscribed before the project. List price is $20/month, or $17/month billed yearly | [claude.com/pricing](https://claude.com/pricing) |

**Total: $0.** We don't use any design or video-editing tools, so they aren't on the list.

## Which free options work for us

Free plans cover everything we use. **The one rule is to keep the repo public.**

- **GitHub Free covers hosting and automation.** Pages and the free Actions minutes both depend on
  the repo staying public, which it already is. Making it private would break both.
- **Claude Free works for research and writing.** Avery, Robert and Raul use it. Claude Code
  isn't on the free plan, but the two people who build with it, Rene and Camila, already have Pro.
- **No domain or server is needed.** The site is static, the free github.io address works, and
  the price data needs no API key.

## Added since the document

- **Fonts cost $0.** Nunito and Inter (Avery's design) are free under the SIL Open Font License
  and self-hosted in `assets/fonts/`.
- **Avery's parked platform ideas** (`docs/AVERY-WEB-DESIGN.md`: Vercel, a hosted database,
  SerpApi) all have free tiers, but nothing has been signed up for. If they're ever built, add
  them here first.
