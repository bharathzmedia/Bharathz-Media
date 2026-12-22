// Runs on Vercel. Keeps your API key hidden from visitors.
export default async function handler(req, res) {
  try {
    if (req.method !== "POST") return res.status(405).end();
    const { image } = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    if (!image || image.length > 4000000) return res.status(400).end();

    // If one model is busy, try the next
    let r;
    for (const model of ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-2.5-flash"]) {
      r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ parts: [
            { inline_data: { mime_type: "image/jpeg", data: image } },
            { text: 'You are a friendly, honest photography mentor. Review this photo. Reply with only JSON: {"overall":n,"composition":n,"lighting":n,"color":n,"sharpness":n,"tips":["...","...","..."]}. Each n is a whole number from 1 to 5. Tips are specific improvements for this photo, one sentence each.' }
          ]}],
          generationConfig: { responseMimeType: "application/json" }
        })
      });
      if (r.ok) break;
      console.error(model, r.status);
    }
    if (!r.ok) throw new Error(await r.text());
    const data = await r.json();
    const text = data.candidates[0].content.parts.map(p => p.text || "").join("");
    res.status(200).json(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "review failed" });
  }
}
