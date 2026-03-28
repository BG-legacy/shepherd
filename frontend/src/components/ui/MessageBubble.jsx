export function MessageBubble({ content, isUser, isLoading }) {
  if (isLoading && !isUser) {
    return (
      <div className="flex w-full justify-start px-1 py-1">
        <div
          className="font-ui max-w-[85%] rounded-2xl rounded-bl-md bg-cream-deep px-4 py-3 shadow-sm"
          role="status"
          aria-live="polite"
          aria-label="Loading response"
        >
          <span className="inline-flex items-center gap-1.5">
            <span
              className="breathing inline-block h-2 w-2 rounded-full bg-brown-mid"
              style={{ animationDelay: '0ms' }}
            />
            <span
              className="breathing inline-block h-2 w-2 rounded-full bg-brown-mid"
              style={{ animationDelay: '150ms' }}
            />
            <span
              className="breathing inline-block h-2 w-2 rounded-full bg-brown-mid"
              style={{ animationDelay: '300ms' }}
            />
          </span>
        </div>
      </div>
    )
  }

  return (
    <div
      className={[
        'flex w-full px-1 py-1',
        isUser ? 'justify-end' : 'justify-start',
      ].join(' ')}
    >
      <div
        className={[
          'font-body max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm',
          isUser
            ? 'rounded-br-md bg-gold-pale text-brown-deep'
            : 'rounded-bl-md bg-cream-deep text-brown-deep',
        ].join(' ')}
      >
        {content}
      </div>
    </div>
  )
}

export default MessageBubble
