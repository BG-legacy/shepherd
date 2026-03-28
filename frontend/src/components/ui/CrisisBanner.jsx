import { Button } from '@/components/ui/Button'

export function CrisisBanner({ onConnectShepherd }) {
  return (
    <div
      className="font-ui rounded-2xl border border-state-lost-border bg-state-lost-bg px-4 py-3 text-brown-deep shadow-sm"
      role="status"
    >
      <p className="text-sm font-semibold text-state-lost">
        If you might hurt yourself or someone else, please reach out now.
      </p>
      <p className="mt-1 text-sm text-brown-mid">
        You deserve real-time support. We can connect you with someone who can help.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={onConnectShepherd}>
          Connect with someone now
        </Button>
        <a
          className="font-ui inline-flex min-h-9 items-center justify-center rounded-full border-2 border-brown-deep/15 px-4 text-sm font-medium text-brown-deep hover:bg-brown-deep/5"
          href="tel:988"
        >
          Call 988
        </a>
      </div>
    </div>
  )
}

export default CrisisBanner
