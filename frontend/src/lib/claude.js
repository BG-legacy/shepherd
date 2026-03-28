import api, { BACKEND_URL } from './api'

const FALLBACK_RESPONSES = [
  "Something in what you just said landed with me. Can you tell me more about what that feels like right now?",
  "I hear you. And I want you to know — whatever you're carrying right now, you don't have to sort through it alone. What part of this weighs on you the most?",
  "That takes courage to name out loud. A lot of people feel exactly what you're describing but never say it. What would it look like for you if that weight got a little lighter?",
  "There's a rawness in what you're sharing that I want to honor. You're not performing here — you're being honest. What's the question underneath the question you just asked?",
  "I'm sitting with what you just told me. There's no rush to have an answer right now. Sometimes the most important thing is just having someone witness what you're going through. What do you need most in this moment?",
  "You know what strikes me? You came here. Whatever part of you decided to walk through this door — that part knew something. What do you think it was looking for?",
  "I've heard versions of this before, but yours is yours. And it matters. Not because it's unique — but because you are. What would it mean to you if someone just... stayed? Without trying to fix it?",
  "There's a psalm — Psalm 88 — that ends in darkness. No resolution. No happy ending. Just someone telling God exactly how abandoned they feel. The tradition kept it. Which means your honesty has a place here too. What's the part you haven't said yet?",
]

let fallbackIndex = 0

function getFallbackResponse(userMessage) {
  const lower = (userMessage || '').toLowerCase()

  if (lower.includes('lgbtq') || lower.includes('gay') || lower.includes('queer') || lower.includes('identity')) {
    return {
      content: [{
        text: "That question matters. And I want you to know — sincere, thoughtful people who love the tradition read it differently on this. What remains constant across every reading is this: every person carries the image of God, the two greatest commandments are about love, and Jesus consistently moved toward people who were told they didn't belong. I'm not going to resolve a conversation that the church itself hasn't resolved. But I will sit in it with you. What does belonging look like for you?",
      }],
    }
  }

  if (lower.includes('depress') || lower.includes('mental health') || lower.includes('anxiety') || lower.includes('broken')) {
    return {
      content: [{
        text: "One of the prophets — Elijah — had just done the greatest thing in his life. And then he sat under a tree and asked God to let him die. He wasn't rebuked for it. He was fed. He was told to sleep. And then he was asked one gentle question: 'What are you doing here, Elijah?' The tradition has more room for psychological suffering than most churches suggest. Your pain is not a faith failure. What does the heaviest part of this feel like right now?",
      }],
    }
  }

  if (lower.includes('church hurt') || lower.includes('pastor') || lower.includes('toxic') || lower.includes('abused')) {
    return {
      content: [{
        text: "What was done to you in the name of faith was not faith. And the anger you feel — that's not something to fix. Job argued with God for 37 chapters. His friends gave the theologically correct answers. God called Job honest and his friends wrong. Your anger might be the most honest prayer you've ever prayed. What did they take from you that you're still trying to get back?",
      }],
    }
  }

  if (lower.includes('lost') || lower.includes('believe') || lower.includes('faith') || lower.includes('doubt')) {
    return {
      content: [{
        text: "\"Where are you?\" — that's the first question God asks in all of scripture. Genesis 3:9. God already knew the answer. The question was for the person. You don't have to know what you believe to belong somewhere. Thomas refused to believe without touching the wounds himself. Jesus didn't lecture him — he came back and let him touch them. What would it mean to you if doubt wasn't the opposite of faith, but part of it?",
      }],
    }
  }

  if (lower.includes('pray') || lower.includes('god') || lower.includes('bible') || lower.includes('scripture')) {
    return {
      content: [{
        text: "Half the Psalms are complaints directed at God. Accusations, even. \"My God, my God, why have you forsaken me\" — Psalm 22 — those are the words Jesus himself cried from the cross. If he felt abandoned, your doubt isn't disqualifying. It's deeply human. What's the conversation you wish you could have — with God, or about God — without anyone judging you for it?",
      }],
    }
  }

  const response = FALLBACK_RESPONSES[fallbackIndex % FALLBACK_RESPONSES.length]
  fallbackIndex++
  return { content: [{ text: response }] }
}

let _useFallback = false
let _failCount = 0

export async function callClaude(promptType, messages, context = {}) {
  try {
    return await api.post('/api/ai/moderate', { content: messages[0]?.content, contentType: promptType })
  } catch (err) {
    throw err
  }
}

export async function callClaudeListeningRoom(messages, entryPath) {
  if (_useFallback && _failCount >= 2) {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')
    await new Promise((r) => setTimeout(r, 800 + Math.random() * 1200))
    return getFallbackResponse(lastUserMsg?.content)
  }

  try {
    const data = await api.post('/api/ai/listening-room', {
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      entryPath,
    })

    _failCount = 0
    _useFallback = false
    return data
  } catch {
    _failCount++
    if (_failCount >= 2) _useFallback = true
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')
    await new Promise((r) => setTimeout(r, 600 + Math.random() * 800))
    return getFallbackResponse(lastUserMsg?.content)
  }
}

export async function sendToListeningRoom(messages, entryPath) {
  const res = await fetch(`${BACKEND_URL}/api/ai/listening-room`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      entryPath,
    }),
  })

  if (!res.ok) throw new Error('AI unavailable')
  return res
}

export async function generateShepherdStarter(shepherdName, entryPath) {
  return api.post('/api/ai/crook-draft', {
    memberId: 'self',
    context: `Generate a gentle first message to ${shepherdName}. Entry path: ${entryPath}`,
  })
}
