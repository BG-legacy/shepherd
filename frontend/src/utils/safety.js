export function buildCrisisResponse() {
  return {
    message: "What you're feeling matters deeply. You don't have to carry this alone right now.",
    options: [
      {
        label: 'Talk to my shepherd now',
        action: 'connect_shepherd',
      },
      {
        label: 'Call 988 Suicide & Crisis Lifeline',
        action: 'call',
        value: '988',
      },
      {
        label: 'Text HOME to 741741',
        action: 'text',
        value: '741741',
      },
      {
        label: 'Chat at 988lifeline.org',
        action: 'link',
        value: 'https://988lifeline.org/chat/',
      },
    ],
  }
}

export function getCrisisResources() {
  return {
    hotline: '988',
    text: '741741',
    chat: 'https://988lifeline.org/chat/',
  }
}
