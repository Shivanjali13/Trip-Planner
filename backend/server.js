import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 3001;
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY;
const UNSPLASH_URL = "https://api.unsplash.com/search/photos";

const imageCache = new Map();
const CACHE_TTL_MS=1000*60*60;

const MODEL = "llama-3.3-70b-versatile";

const SYSTEM_PROMPT = `You are a trip-planning engine. You do not chat. You ONLY return a single valid JSON object, nothing else - no markdown fences, no commentary, no leading/trailing text.

Return JSON matching EXACTLY this shape:
{
  "destination": "string - the main destination(s)",
  "summary": "string - 1-2 sentence overview of the trip",
  "days": [
    {
      "day": 1,
      "title": "string - short theme for the day",
      "stops": [
        {
          "name": "string - name of place/activity",
          "time": "string - approx time, e.g. '09:00 AM'",
          "duration": "string - e.g. '1.5 hours'",
          "category": "one of: landmark, food, nature, culture, shopping, nightlife, transport, other",
          "description": "string - 2-3 sentences, specific and useful"
        }
      ]
    }
  ]
}

Rules:
- Infer a reasonable number of days from the user's request (default 3 if unclear). Max 7 days.
- Each day must have between 3 and 6 stops.
- category MUST be one of the exact allowed values listed above.
- Do not invent extra top-level fields.
- Do not wrap the JSON in code fences.
- Respond with the JSON object and absolutely nothing else.`;

function extractJson(text) {
  if (!text) return null;
  // Strip markdown fences if the model added them anyway.
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  // Grab the outermost {...} in case there's stray text around it.
  const first = candidate.indexOf("{");
  const last = candidate.lastIndexOf("}");
  if (first === -1 || last === -1 || last < first) return null;
  const jsonSlice = candidate.slice(first, last + 1);
  try {
    return JSON.parse(jsonSlice);
  } catch {
    return null;
  }
}

const ALLOWED_CATEGORIES = [
  "landmark",
  "food",
  "nature",
  "culture",
  "shopping",
  "nightlife",
  "transport",
  "other",
];

function validateShape(data) {
  if (!data || typeof data !== "object") return "Response was not an object.";
  if (typeof data.destination !== "string" || !data.destination.trim())
    return "Missing or invalid 'destination'.";
  if (!Array.isArray(data.days) || data.days.length === 0)
    return "Missing or empty 'days' array.";

  for (const day of data.days) {
    if (typeof day.day !== "number") return "A day is missing its 'day' number.";
    if (!Array.isArray(day.stops) || day.stops.length === 0)
      return `Day ${day.day} has no stops.`;
    for (const stop of day.stops) {
      if (typeof stop.name !== "string" || !stop.name.trim())
        return `A stop on day ${day.day} is missing a 'name'.`;
      if (!ALLOWED_CATEGORIES.includes(stop.category)) {
        
        stop.category = "other";
      }
    }
  }
  return null; // valid
}

async function callGroq(messages, signal) {
  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 4000,
      response_format: { type: "json_object" },
    }),
    signal,
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    const err = new Error(`Groq API error ${res.status}: ${errBody}`);
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("Groq response had no message content.");
  return text;
}

app.post("/api/plan-trip", async (req, res) => {
  const { prompt } = req.body || {};

  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "invalid_request", message: "Please describe your trip." });
  }

  if (!GROQ_API_KEY) {
    return res.status(500).json({
      error: "server_misconfigured",
      message: "Server is missing GROQ_API_KEY. Add it to backend/.env and restart.",
    });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: prompt.trim() },
  ];

  try {
    let rawText = await callGroq(messages, controller.signal);
    let parsed = extractJson(rawText);
    let shapeError = validateShape(parsed);

    // One repair attempt: tell the model exactly what was wrong and ask again.
    if (!parsed || shapeError) {
      const repairMessages = [
        ...messages,
        { role: "assistant", content: rawText },
        {
          role: "user",
          content: `That was not valid. Problem: "${
            shapeError || "Could not parse as JSON."
          }". Return ONLY the corrected JSON object, matching the schema exactly, nothing else.`,
        },
      ];
      rawText = await callGroq(repairMessages, controller.signal);
      parsed = extractJson(rawText);
      shapeError = validateShape(parsed);
    }

    clearTimeout(timeout);

    if (!parsed || shapeError) {
      return res.status(502).json({
        error: "invalid_model_output",
        message: shapeError || "Model did not return valid JSON.",
      });
    }

    return res.json(parsed);
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === "AbortError") {
      return res.status(504).json({ error: "timeout", message: "The model took too long to respond." });
    }
    console.error(err);
    return res.status(502).json({
      error: "upstream_error",
      message: "Failed to reach the AI model. Please try again.",
    });
  }
});

app.get("/api/image", async (req, res) => {
  const q = (req.query.q || "").toString().trim();
  if (!q) {
    return res.status(400).json({ error: "invalid_request", message: "Missing query." });
  }
 
  // No key configured - fail soft. Frontend falls back to a gradient, no error shown to user.
  if (!UNSPLASH_ACCESS_KEY) {
    return res.json({ url: null, reason: "no_key" });
  }
 
  const cached = imageCache.get(q);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return res.json({ url: cached.url });
  }
 
  try {
    const params = new URLSearchParams({ query: q, per_page: "1", orientation: "landscape" });
    const response = await fetch(`${UNSPLASH_URL}?${params.toString()}`, {
      headers: { Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}` },
    });
 
    if (!response.ok) {
      // Rate-limited (403) or bad key (401) etc - still fail soft, don't break the UI.
      return res.json({ url: null, reason: "upstream_error" });
    }
 
    const data = await response.json();
    const url = data?.results?.[0]?.urls?.small || null;
    imageCache.set(q, { url, timestamp: Date.now() });
    return res.json({ url });
  } catch (err) {
    console.error("Unsplash fetch failed:", err.message);
    return res.json({ url: null, reason: "network_error" });
  }
});
 
app.get("/api/health", (req, res) => res.json({ ok: true }));
 
app.listen(PORT, () => {
  console.log(`Trip planner backend running on http://localhost:${PORT}`);
});