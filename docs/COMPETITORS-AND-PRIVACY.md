# Competitors and privacy: Task #4 research

> **Where this came from.** Summarised from the teammates' Task #4 work (PDF "Shortlist — Task 3
> and 4", 2026-11-30). The privacy findings come from an AI-assisted reading of each company's
> privacy policy, as the task asked. **They have not been re-checked against the live policies**,
> so treat them as "may collect", not as quotes. Policies change. Re-read them before relying on
> this for anything beyond the class project.
>
> The short version is on the site, in `sections/features.html` ("How we compare", "How Shortlist
> is different", "Our privacy promise").

## Competitor spy

| Tool | What it does well | What it doesn't do |
|---|---|---|
| **Google Shopping** | Searches many retailers. Compares prices and filters by brand or price. Shows price insights and price-drop tracking | Can overwhelm shoppers with too many choices. Some listings are sponsored. Information may lag or not include every product |
| **PayPal Honey** | Finds and applies coupon codes at checkout. Offers rewards. Works across many shopping websites | Mainly helps after a shopper has already chosen a product. Focuses less on deciding which product is the best fit |
| **CamelCamelCamel** | Shows Amazon price-history charts. Displays past high and low prices. Lets users set price-drop alerts | Heavily focused on Amazon. Does not provide broad quality comparisons. Does not narrow choices to research-backed finalists across retailers |

**How Shortlist is different:** Shortlist combines product research and price research by
narrowing the choices to 2–3 strong finalists, explaining who each option is best for, comparing
retailer prices, and helping shoppers decide whether a sale is actually a good deal.

## Privacy reader

What three big shopping sites **may collect** about their users:

| Amazon | Walmart | Best Buy |
|---|---|---|
| Name and email | Name, phone, email, and addresses | Name, email, phone, and address |
| Addresses and payment information | Purchase, return, and card information | Payment information |
| Purchase and order history | Device IDs and IP addresses | Purchase and membership data |
| Viewed or searched products | Browsing, search, and geolocation data | Device, browser, IP, and location data |
| Device, IP, and location data | Demographic information | Browsing activity |
| Browsing and interaction activity | Shopping preferences and behavioral inferences | Reviews, chats, and other submitted content |

### Two things Shortlist should avoid collecting

1. **Precise location data.** Do not continuously track a user's exact location. If location is
   needed, let the user choose to give a ZIP code or general area.
2. **Payment and financial information.** Shortlist helps users decide what and where to buy, so
   it does not need to store credit-card numbers, bank details, or other sensitive financial data.

### Privacy as a competitive advantage

Shortlist can make privacy part of its value by collecting only the information needed to make
useful recommendations, instead of building a detailed shopper profile.

## How this fits what we've already decided

- The site today has **no accounts and collects nothing** (decision 0001), so both promises are
  already true. They become real commitments when the platform work in
  `docs/AVERY-WEB-DESIGN.md` (parked) is built. Avery's §6.7 says the same: no third-party
  analytics, and a way to delete a card.
- The fonts are self-hosted, not loaded from Google Fonts, so no third party sees visitors.
