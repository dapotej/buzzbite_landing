# Buzzbite website

Marketing site for [Buzzbite](https://buzzbite.io): social media on autopilot, plus Buzzbite's influencer marketing service.
Static HTML and CSS, no build step. Hosted on Cloudflare Pages (`_redirects`, `_headers`); `vercel.json` does the same on Vercel.

| Page | File |
|---|---|
| Home: social media on autopilot | `index.html` |
| Influencer marketing | `influencer-marketing.html` (served at `/influencer-marketing`) |
| Blog | `blog.html`, `blog-post.html`, `blog.js`, `blog.css`, `blog/posts.json` (same header and footer as the rest of the site) |

- Shared styles: `site.css`. Images and logos: `assets/`.
- Forms (`site.js`): the waitlist, campaign enquiries and creator sign-ups are sent to the Buzzbite app
  (`https://app.buzzbite.io/api/public/leads`) and listed in the app under **Website sign-ups**.
- `vercel.json`: clean URLs, and redirects from the old influencer-era pages to the new ones.
- Local preview: `python3 server.py`, then open http://localhost:5000 (old-style `.html` URLs only).

## Prices by country

`functions/_middleware.js` is a Cloudflare Pages Function. It reads the visitor's country from Cloudflare and,
for visitors in Nigeria, swaps the text of every element with a `data-ngn` attribute for that value (naira prices,
the Paystack note). Everyone else sees US dollars. HTML pages are marked `CDN-Cache-Control: no-store` so
Cloudflare never serves one visitor's currency to another. Try it locally with `wrangler pages dev .` and `?country=NG`.
