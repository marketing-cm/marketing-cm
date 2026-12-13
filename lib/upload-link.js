const { createHmac, timingSafeEqual } = require("node:crypto");

function sign(encoded, secret) {
  return createHmac("sha256", secret).update(encoded).digest("base64url");
}

function makeUploadToken(order, secret, now = Date.now()) {
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(order) || secret.length < 32) {
    throw new Error("Auftragsnummer oder Signaturschlüssel ungültig.");
  }
  const payload = { order, expires: now + 30 * 24 * 60 * 60 * 1000 };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return encoded + "." + sign(encoded, secret);
}

function verifyUploadToken(token, secret, now = Date.now()) {
  if (typeof token !== "string" || token.length > 512 || secret.length < 32) return null;
  const [encoded, signature, extra] = token.split(".");
  if (!encoded || !signature || extra !== undefined) return null;
  const expected = Buffer.from(sign(encoded, secret));
  const supplied = Buffer.from(signature);
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return null;
  try {
    const { order, expires } = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    return typeof order === "string" && /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(order) &&
      Number.isSafeInteger(expires) && expires > now ? { order, expires } : null;
  } catch {
    return null;
  }
}

const earlyStartText = "Ich verlange ausdrücklich, dass CM Marketing vor Ablauf der 14-tägigen Rücktrittsfrist mit den vereinbarten Arbeiten beginnt. Ich bestätige, dass ich bei vollständiger Erbringung der vereinbarten Dienstleistung mein Rücktrittsrecht verliere.";

module.exports = { makeUploadToken, verifyUploadToken, earlyStartText };
