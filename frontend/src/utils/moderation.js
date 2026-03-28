const CRISIS_PATTERNS = [
  /\bwant\s+to\s+(die|end\s+(my|it|this)\s*(life)?|kill\s+my\s*self)\b/i,
  /\bdon'?t\s+want\s+to\s+(be\s+here|live|exist|go\s+on)\s*(anymore|any\s+more|any\s+longer)?\b/i,
  /\b(suicid|self[- ]?harm|end\s+it\s+all|no\s+reason\s+to\s+live)\b/i,
  /\b(hurting|cutting|harming)\s+(myself|my\s*self)\b/i,
  /\bbetter\s+off\s+(dead|without\s+me)\b/i,
  /\bno\s+one\s+would\s+(care|notice|miss\s+me)\s*(if\s+i)?\b/i,
  /\b(plan|planning|planned)\s+to\s+(end|kill|hurt)\b/i,
]

export async function moderateContent(content, contentType) {
  const response = await fetch('/api/moderate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, contentType }),
  })

  if (!response.ok) {
    throw new Error(`Moderation failed: ${response.status}`)
  }

  return response.json()
}

export function containsCrisisLanguage(text) {
  if (!text) return false
  return CRISIS_PATTERNS.some(pattern => pattern.test(text))
}

export function sanitizeInput(text) {
  if (!text) return ''
  let clean = text
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]*>/g, '')
  return clean.trim()
}
