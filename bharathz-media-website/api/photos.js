// Saves and lists photos uploaded from the website (Vercel Blob).
import { put, list } from "@vercel/blob";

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
    if (req.method !== "POST") return res.status(405).end();
    const { password, title, text, image } = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) return res.status(401).end();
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
