import { useState, useRef, useEffect } from 'react'
import { sendToGemini } from '../lib/gemini'
import { trackChatQuery } from '../lib/analytics'
import { GEMINI_SYSTEM_PROMPT } from '../data/venueData'
import { Send, Zap, RotateCcw } from 'lucide-react'
import clsx from 'clsx'

const SUGGESTIONS = [
  "Where's the shortest food queue?",
  "Best exit route for me?",
  "Which restroom has no wait?",
  "How full is the East Stand?",
  "Is there parking available?",
  "Any active deals or offers?",
]

function renderMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
}

export default function GeminiChat({ venue, venueData }) {
  const [messages, setMessages]   = useState([
    { role: 'assistant', content: "Hey! I'm your QueueZero AI assistant — powered by Gemini. I have live data on crowd density, wait times, and exit routes. Ask me anything about the stadium right now!", ts: new Date() }
  ])
  const [input, setInput]         = useState('')
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState(null)
  const bottomRef                 = useRef(null)
  const inputRef                  = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function send(text) {
    const msg = (text || input).trim()
    if (!msg || loading) return
    setInput('')
    setError(null)

    trackChatQuery(msg)
    const userMsg = { role: 'user', content: msg, ts: new Date() }
    const history = [...messages, userMsg].map((m) => ({ role: m.role, content: m.content }))
    setMessages((prev) => [...prev, userMsg])
    setLoading(true)

    try {
      const systemPrompt = venue && venueData ? GEMINI_SYSTEM_PROMPT(venue, venueData) : undefined
      const reply = await sendToGemini(history, systemPrompt)
      setMessages((prev) => [...prev, { role: 'assistant', content: reply, ts: new Date() }])
    } catch (e) {
      setError('Could not reach Gemini. Check your API key in .env')
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  function reset() {
    setMessages([{ role: 'assistant', content: "Session reset! Ask me anything about the stadium.", ts: new Date() }])
    setError(null)
  }

  const formatTime = (d) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center">
            <Zap size={16} className="text-accent" />
          </div>
          <div>
            <p className="text-bright text-sm font-semibold">Gemini AI Assistant</p>
            <p className="text-muted text-[11px]">Live stadium data · context-aware</p>
          </div>
        </div>
        <button onClick={reset} className="text-muted hover:text-text p-1.5 rounded-lg hover:bg-panel transition-colors">
          <RotateCcw size={15} />
        </button>
      </div>

      {/* Messages */}
      <div role="log" aria-label="Chat messages" aria-live="polite" className="flex-1 overflow-y-auto flex flex-col gap-3 pr-1">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={clsx('flex', msg.role === 'user' ? 'justify-end' : 'justify-start', 'animate-fade-up')}
          >
            <div className="max-w-[85%]">
              {msg.role === 'assistant' && (
                <div className="flex items-center gap-1.5 mb-1 ml-1">
                  <div className="w-4 h-4 rounded bg-accent flex items-center justify-center">
                    <span className="font-display font-black text-void text-[9px]">Q</span>
                  </div>
                  <span className="text-muted text-[11px]">QueueZero · {formatTime(msg.ts)}</span>
                </div>
              )}
              <div
                className={clsx(msg.role === 'user' ? 'chat-user px-4 py-2.5 text-sm font-medium' : 'chat-ai px-4 py-3 text-sm text-text leading-relaxed')}
                dangerouslySetInnerHTML={{ __html: msg.role === 'assistant' ? renderMarkdown(msg.content) : msg.content }}
              />
              {msg.role === 'user' && (
                <p className="text-muted text-[10px] text-right mt-1 mr-1">{formatTime(msg.ts)}</p>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start animate-fade-up">
            <div className="chat-ai px-4 py-3 flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <span key={i} className="w-1.5 h-1.5 rounded-full bg-muted animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="bg-danger/10 border border-danger/30 rounded-xl px-4 py-3 text-danger text-sm">
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 2 && (
        <div className="flex gap-2 overflow-x-auto py-2 scrollbar-hide">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="flex-shrink-0 text-xs text-muted border border-border rounded-full px-3 py-1.5 hover:border-accent/40 hover:text-text transition-colors bg-panel"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="mt-2 flex gap-2 items-end">
        <div className="flex-1 bg-panel border border-border rounded-2xl px-4 py-3 flex items-center gap-2 focus-within:border-accent/50 transition-colors">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()}
            placeholder="Ask about queues, exits, crowd..." aria-label="Message input"
            className="flex-1 bg-transparent text-text text-sm outline-none placeholder:text-muted"
            disabled={loading}
          />
        </div>
        <button
          aria-label="Send message"
          onClick={() => send()}
          disabled={!input.trim() || loading}
          className="w-11 h-11 rounded-2xl bg-accent text-void flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:bg-accent-dim transition-colors flex-shrink-0"
        >
          <Send size={16} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  )
}
