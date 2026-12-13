const { createHash } = require("node:crypto");
const { makeUploadToken } = require("../lib/upload-link");

const websiteUrl = "https://www.marketing-cm.at";
const serviceHours = { bilder: 2, "bilder-neu": 3, texte: 2, design: 3, handy: 2, seite: 2, legal: 1, seo: 3 };

function calculateQuote(services, payment) {
  if (!Array.isArray(services) || !services.length || services.length > 7 ||
      new Set(services).size !== services.length ||
      services.some(key => typeof key !== "string" || !Object.hasOwn(serviceHours, key)) ||
      (services.includes("bilder") && services.includes("bilder-neu")) ||
      !["deposit", "full"].includes(payment)) return null;
  const hours = services.reduce((total, key) => total + serviceHours[key], 0);
  const estimate = hours * 8000;
  const net = Math.round(estimate * (payment === "deposit" ? 0.5 : 0.98));
  return { hours, estimate, net, gross: net + Math.round(net * 0.2) };
}

async function stripeRequest(path, key, options = {}) {
  const response = await fetch("https://api.stripe.com/v1/" + path, {
    ...options,
    headers: { Authorization: "Bearer " + key, ...options.headers },
    signal: AbortSignal.timeout(12000),
  });
  const result = await response.json();
  if (!response.ok) {
    const details = [result.error?.type, result.error?.code, result.error?.param]
      .filter(value => typeof value === "string" && /^[a-z0-9_\[\].]{1,120}$/i.test(value));
    let message = typeof result.error?.message === "string" ? result.error.message : "";
    if (options.body instanceof URLSearchParams) {
      for (const field of ["customer_email", "metadata[website]", "payment_intent_data[metadata][website]"]) {
        const value = options.body.get(field);
        if (value) message = message.replaceAll(value, "[redacted]");
      }
    }
    message = message.replace(/\b(?:rk|sk)_(?:live|test)_\S+/g, "[redacted]");
    throw new Error("Stripe HTTP " + response.status + " " + details.join(" ") + " " + message.slice(0, 300));
  }
  return result;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const key = process.env.STRIPE_SECRET_KEY || "";
  const taxRate = process.env.STRIPE_VAT_RATE_ID || "";
  const ready = /^(?:rk|sk)_live_/.test(key) && /^txr_[A-Za-z0-9]+$/.test(taxRate);
  if (req.method === "GET" && !req.query?.session_id) return res.status(200).json({ ready });
  if (!ready) return res.status(503).json({ error: "Die Online-Zahlung für Website-Updates ist noch nicht verfügbar." });
  if (req.method === "GET") {
    const id = req.query.session_id;
    if (typeof id !== "string" || !/^cs_live_[A-Za-z0-9_]{12,150}$/.test(id)) {
      return res.status(400).send("Die Zahlungsreferenz ist ungültig.");
    }
    try {
      const session = await stripeRequest("checkout/sessions/" + id, key);
      if (session.metadata?.flow !== "cm-website-update" || session.payment_status !== "paid") {
        return res.status(409).send("Die Zahlung ist noch nicht bestätigt.");
      }
      const text = "Hallo CM Marketing, ich habe mein Website-Update bezahlt und möchte den Starttermin vereinbaren. Referenz: " + id.slice(-12);
      const whatsapp = "https://wa.me/436765874888?text=" + encodeURIComponent(text);
      const uploadSecret = process.env.UPLOAD_LINK_SECRET || "";
      if (uploadSecret.length < 32) return res.redirect(303, whatsapp);
      const uploadToken = makeUploadToken("WEB-" + id.slice(-24), uploadSecret);
      const upload = websiteUrl + "/upload#" + uploadToken;
      res.setHeader("Referrer-Policy", "no-referrer");
      res.setHeader("X-Robots-Tag", "noindex");
      res.setHeader("Content-Security-Policy", "default-src 'none'; style-src https://www.marketing-cm.at 'self'; img-src https://www.marketing-cm.at 'self'; base-uri 'none'; frame-ancestors 'none'");
      return res.status(200).send([
        '<!doctype html><html lang="de"><head><meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        '<title>Zahlung bestätigt | CM Marketing</title>',
        '<link rel="stylesheet" href="https://www.marketing-cm.at/upload/upload.css"></head><body>',
        '<header><img src="https://www.marketing-cm.at/cm-logo.png" alt="CM Marketing" width="72" height="72"></header>',
        '<main><h1>Zahlung bestätigt</h1>',
        '<p>Danke für deine Buchung. Sende uns deine Projekt-Unterlagen und vereinbare den Starttermin.</p>',
        '<p><a href="' + upload + '">Projekt-Unterlagen hochladen</a></p>',
        '<p><a href="' + whatsapp + '">Starttermin per WhatsApp vereinbaren</a></p>',
        '</main></body></html>'
      ].join(""));
    } catch (error) {
      console.error("Update checkout verification", error.message);
      return res.status(502).send("Die Zahlungsbestätigung konnte gerade nicht geprüft werden.");
    }
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Methode nicht unterstützt." });
  const { services, payment, website, requestId, leadOffer } = req.body ?? {};
  const quote = calculateQuote(services, payment);
  const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
  let url;
  try {
    url = new URL(website);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw new Error();
    url.search = "";
    url.hash = "";
  } catch {
    return res.status(400).json({ error: "Bitte gib eine gültige Website-Adresse ein." });
  }
  if (!quote || url.href.length > 400 || email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof requestId !== "string" || !/^[a-f0-9-]{36}$/i.test(requestId)) {
    return res.status(400).json({ error: "Bitte prüfe deine Auswahl und E-Mail-Adresse." });
  }
  const metadata = {
    flow: "cm-website-update", services: services.slice().sort().join(","),
    payment, website: url.href, quoted_hours: String(quote.hours),
    estimate_net_cents: String(quote.estimate), followup_offer: leadOffer === true ? "yes" : "no",
  };
  const idempotencyKey = createHash("sha256").update(JSON.stringify([requestId, email, metadata])).digest("hex");
  const body = new URLSearchParams({
    mode: "payment",
    "managed_payments[enabled]": "false",
    customer_email: email,
    billing_address_collection: "required",
    success_url: websiteUrl + "/api/update-checkout?session_id={CHECKOUT_SESSION_ID}",
    cancel_url: websiteUrl + "/onboarding#rechner",
    "line_items[0][price_data][currency]": "eur",
    "line_items[0][price_data][unit_amount]": String(quote.net),
    "line_items[0][price_data][tax_behavior]": "exclusive",
    "line_items[0][price_data][product_data][name]": payment === "deposit"
      ? "Website-Update – 50 % Anzahlung" : "Website-Update – Vorauszahlung mit 2 % Skonto",
    "line_items[0][price_data][product_data][description]": "Vorauszahlung auf den geschätzten Aufwand von " + quote.hours + " Stunden." + (payment === "deposit" ? " Restzahlung nach Fertigstellung und deiner Freigabe." : ""),
    "line_items[0][quantity]": "1",
    "line_items[0][tax_rates][0]": taxRate,
  });
  for (const [field, value] of Object.entries(metadata)) {
    body.set("metadata[" + field + "]", value);
    body.set("payment_intent_data[metadata][" + field + "]", value);
  }
  try {
    const session = await stripeRequest("checkout/sessions", key, {
      method: "POST", body,
      headers: { "Content-Type": "application/x-www-form-urlencoded", "Idempotency-Key": idempotencyKey },
    });
    if (session.livemode !== true || session.amount_total !== quote.gross ||
        typeof session.url !== "string" || !session.url.startsWith("https://checkout.stripe.com/")) {
      throw new Error("Unerwarteter Checkout-Modus oder Betrag");
    }
    return res.status(201).json({ url: session.url });
  } catch (error) {
    console.error("Update checkout creation", error.message);
    return res.status(502).json({ error: "Stripe konnte den Checkout gerade nicht öffnen. Bitte versuche es erneut." });
  }
};
module.exports.calculateQuote = calculateQuote;
