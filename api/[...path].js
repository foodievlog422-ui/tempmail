// Same-origin proxy to the mail.tm API.
// The browser cannot call api.mail.tm directly (no CORS headers),
// so every /api/* request is forwarded here, server-side.
const UPSTREAM = "https://api.mail.tm";
const ALLOWED = ["domains", "accounts", "token", "messages", "me"];

module.exports.config = { api: { bodyParser: false } };

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

module.exports = async (req, res) => {
  // Parse from req.url directly: req.query.path is not reliably
  // populated for catch-all functions on Vercel.
  const parsed = new URL(req.url, "http://localhost");
  const parts = parsed.pathname
    .replace(/^\/api\//, "")
    .split("/")
    .filter(Boolean)
    .map(decodeURIComponent);
  const path = parts.join("/");
  if (!ALLOWED.includes(parts[0])) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const query = parsed.searchParams;
  const qs = query.toString();
  const url = UPSTREAM + "/" + path + (qs ? "?" + qs : "");

  const headers = {
    Accept: "application/ld+json",
    // mail.tm rejects some datacenter requests with 403; a normal
    // browser user-agent avoids its bot filter.
    "User-Agent":
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
    "Accept-Language": "en-IN,en;q=0.9",
  };
  if (req.headers.authorization) headers.Authorization = req.headers.authorization;
  if (req.headers["content-type"]) headers["Content-Type"] = req.headers["content-type"];

  const init = { method: req.method, headers };
  if (req.method !== "GET" && req.method !== "HEAD") {
    const body = await readBody(req);
    if (body.length) init.body = body;
  }

  try {
    const upstream = await fetch(url, init);
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.status(upstream.status);
    const ct = upstream.headers.get("content-type");
    if (ct) res.setHeader("Content-Type", ct);
    const cd = upstream.headers.get("content-disposition");
    if (cd) res.setHeader("Content-Disposition", cd);
    res.setHeader("Cache-Control", "no-store");
    res.end(buf);
  } catch (e) {
    res.status(502).json({ error: "Mail service unreachable, try again" });
  }
};
