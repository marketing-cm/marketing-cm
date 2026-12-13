const { randomUUID } = require("node:crypto");
const { verifyUploadToken, earlyStartText } = require("../lib/upload-link");

const maxFileBytes = 3_800_000;
const maxRequestBytes = 4_300_000;

function detectFormat(buffer) {
  if (buffer.subarray(0, 5).toString() === "%PDF-") return ["pdf", "application/pdf"];
  if (buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) return ["jpg", "image/jpeg"];
  if (buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return ["png", "image/png"];
  if (buffer.subarray(0, 4).toString() === "RIFF" && buffer.subarray(8, 12).toString() === "WEBP") {
    return ["webp", "image/webp"];
  }
  return null;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Bitte nutze deinen persönlichen Upload-Link." });
  }
  const secret = process.env.UPLOAD_LINK_SECRET ?? "";
  const storageToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (secret.length < 32 || !storageToken) {
    return res.status(503).json({ error: "Der Upload ist derzeit nicht verfügbar." });
  }
  const token = req.headers.authorization?.match(/^Bearer ([A-Za-z0-9_.-]+)$/)?.[1];
  const order = verifyUploadToken(token, secret);
  if (!order) return res.status(401).json({ error: "Dein Upload-Link ist ungültig oder abgelaufen." });

  const contentType = req.headers["content-type"] ?? "";
  if (!contentType.startsWith("multipart/form-data;")) {
    return res.status(415).json({ error: "Bitte sende die Unterlagen über das Upload-Formular." });
  }
  const large = () => res.status(413).json({ error: "Die ausgewählten Dateien sind zusammen zu groß. Bitte lade höchstens 3,8 MB pro Sendung hoch." });
  const chunks = [];
  let size = 0;
  let form;
  try {
    for await (const chunk of req) {
      size += chunk.length;
      if (size > maxRequestBytes) return large();
      chunks.push(chunk);
    }
    form = await new Response(Buffer.concat(chunks), { headers: { "Content-Type": contentType } }).formData();
  } catch {
    return res.status(400).json({ error: "Die Unterlagen konnten nicht gelesen werden." });
  }
  const files = form.getAll("files").filter(file => typeof file === "object" && file.size > 0);
  const notes = form.get("notes");
  if (files.length > 10 || files.reduce((total, file) => total + file.size, 0) > maxFileBytes) return large();
  if (typeof notes !== "string" || notes.length > 3000 || (!files.length && !notes.trim())) {
    return res.status(400).json({ error: "Bitte wähle mindestens eine Datei oder ergänze eine Projektangabe." });
  }
  const prepared = [];
  for (const [index, file] of files.entries()) {
    const bytes = Buffer.from(await file.arrayBuffer());
    const format = detectFormat(bytes);
    if (!format) return res.status(415).json({ error: "Bitte lade JPG-, PNG-, WebP- oder PDF-Dateien hoch." });
    prepared.push({ key: (index + 1) + "." + format[0], type: format[1], bytes, name: file.name.slice(0, 200) });
  }

  const submissionId = randomUUID();
  const prefix = "project-uploads/" + order.order + "/" + submissionId + "/";
  const uploaded = [];
  try {
    const { put, del } = await import("@vercel/blob");
    const save = async (path, body, type) => {
      const blob = await put(prefix + path, body, { access: "private", token: storageToken, contentType: type });
      uploaded.push(blob.url);
    };
    try {
      for (const file of prepared) await save(file.key, file.bytes, file.type);
      await save("eingang.json", JSON.stringify({
        order: order.order,
        receivedAt: new Date().toISOString(),
        notes: notes.trim(),
        earlyStart: form.get("earlyStart") === "yes" ? { requested: true, text: earlyStartText } : { requested: false },
        files: prepared.map(({ key, name, type }) => ({ key, name, type })),
      }, null, 2), "application/json");
    } catch (error) {
      if (uploaded.length) await del(uploaded, { token: storageToken }).catch(() => undefined);
      throw error;
    }
  } catch {
    return res.status(502).json({ error: "Die Unterlagen konnten gerade nicht gespeichert werden. Bitte versuche es erneut." });
  }
  return res.status(201).json({ received: true });
};
