// Saves and lists photos uploaded from the website (Vercel Blob).
import { put, list, del } from "@vercel/blob";

const MAX = 12; // gallery space for uploaded photos

export default async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const { blobs } = await list({ prefix: "gallery/" });
      return res.status(200).json(blobs
        .sort((a, b) => a.pathname.localeCompare(b.pathname))
        .map(b => {
          const code = b.pathname.split("~")[1].replace(".jpg", "");
          const [title, text] = JSON.parse(Buffer.from(code, "base64url").toString());
          return { url: b.url, title, text };
        }));
    }
    if (req.method !== "POST" && req.method !== "DELETE") return res.status(405).end();
    const { password, title, text, image, url } = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) return res.status(401).end();
    const { blobs } = await list({ prefix: "gallery/" });
    if (req.method === "DELETE") {
      if (!blobs.some(b => b.url === url)) return res.status(404).end();
      await del(url);
      return res.status(200).json({ ok: true });
    }
    if (blobs.length >= MAX) return res.status(409).end();
    if (!image || !title) return res.status(400).end();
    const info = [String(title).slice(0, 30), String(text || "").slice(0, 150)];
    const name = `gallery/${Date.now()}~${Buffer.from(JSON.stringify(info)).toString("base64url")}.jpg`;
    const blob = await put(name, Buffer.from(image, "base64"), { access: "public", contentType: "image/jpeg" });
    res.status(200).json({ url: blob.url, title: info[0], text: info[1] });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "photo storage failed" });
  }
}
