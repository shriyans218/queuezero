import { GEMINI_SYSTEM_PROMPT } from '../data/mockData'

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const USE_GEMINI = !!GEMINI_API_KEY

const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`

// Fallback canned responses when no API key is set
const CANNED = [
  "Head to **Snack Bar West** — only a 5-minute wait right now, much better than Food Court North at 14 minutes.",
  "**Restroom Block B** has the shortest queue at just 3 minutes. Block C is very busy (19 min), so avoid that one.",
  "I'd recommend **Gate A → Metro** as your exit. Low crowd, 8-minute walk, and the metro departs every 4 minutes.",
  "The East Stand is at 94% capacity — please use alternate seating in the North or West Stand.",
  "Parking Zone C has the shortest wait at 4 minutes. Zones A and B are heavily backed up right now.",
  "There's a 30% merchandise discount active for the next 20 minutes — wait time at the store is only 7 minutes!",
]
let cannedIdx = 0

// ── Send message to Gemini ────────────────────────────────────────────────────
export async function sendToGemini(history, systemPrompt) {
  if (!USE_GEMINI) {
    // Return simulated response
    await new Promise((r) => setTimeout(r, 900 + Math.random() * 600))
    const resp = CANNED[cannedIdx % CANNED.length]
    cannedIdx++
    return resp
  }

  // Build Gemini contents array from chat history
  const contents = history.map((msg) => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }],
  }))

  const body = {
    system_instruction: {
      parts: [{ text: systemPrompt || GEMINI_SYSTEM_PROMPT }],
    },
    contents,
    generationConfig: {
      maxOutputTokens: 300,
      temperature: 0.7,
    },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT',        threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_HATE_SPEECH',       threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
    ],
  }

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err?.error?.message || 'Gemini API error')
  }

  const data = await res.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not get a response.'
}
