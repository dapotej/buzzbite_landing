// Cloudflare Pages Function: show prices in the visitor's currency.
// Visitors in Nigeria see naira (they pay with Paystack); everyone else sees US dollars.
// Any element with a data-ngn attribute has its text swapped for that value for Nigerian visitors,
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
  const naira = country === "NG";

  const rewritten = new HTMLRewriter()
    .on("html", { element(el) { el.setAttribute("data-currency", naira ? "ngn" : "usd"); } })
    .on("[data-ngn]", { element(el) { if (naira) el.setInnerContent(el.getAttribute("data-ngn")); } })
    .transform(res);

  const headers = new Headers(rewritten.headers);
  headers.set("Cache-Control", "private, max-age=0, must-revalidate");
  headers.set("CDN-Cache-Control", "no-store");
  headers.append("Vary", "Accept-Encoding");
  return new Response(rewritten.body, { status: rewritten.status, statusText: rewritten.statusText, headers });
}
