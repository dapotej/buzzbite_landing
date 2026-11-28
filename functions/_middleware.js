// Cloudflare Pages Function: show prices in the visitor's currency.
// Visitors in Nigeria see naira (they pay with Paystack), UK visitors pounds, everyone else US dollars.
// Elements with data-ngn / data-gbp attributes have their text swapped for that value,
// before the page leaves Cloudflare, so there's no toggle and no flicker.
//
// HTML pages are then marked as not shareable in Cloudflare's cache: one cached copy would show
// the same currency to everyone.
export async function onRequest({ request, next }) {
  const res = await next();
  const type = res.headers.get("content-type") || "";
  if (!type.includes("text/html")) return res;

  const url = new URL(request.url);
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  // Local previews can try a country with ?country=NG; on the live site only Cloudflare decides.
  const country = ((local && url.searchParams.get("country")) || (request.cf && request.cf.country) || "").toUpperCase();
  // Naira for Nigeria (Paystack); pounds for the UK and Crown Dependencies; dollars elsewhere.
  const currency = country === "NG" ? "ngn" : ["GB", "IM", "JE", "GG"].includes(country) ? "gbp" : "usd";

  const rewritten = new HTMLRewriter()
    .on("html", { element(el) { el.setAttribute("data-currency", currency); } })
    .on("[data-ngn], [data-gbp]", {
      element(el) {
        const value = currency === "usd" ? null : el.getAttribute(`data-${currency}`);
        if (value) el.setInnerContent(value);
      },
    })
    .transform(res);

  const headers = new Headers(rewritten.headers);
  headers.set("Cache-Control", "private, max-age=0, must-revalidate");
  headers.set("CDN-Cache-Control", "no-store");
  headers.append("Vary", "Accept-Encoding");
  return new Response(rewritten.body, { status: rewritten.status, statusText: rewritten.statusText, headers });
}
