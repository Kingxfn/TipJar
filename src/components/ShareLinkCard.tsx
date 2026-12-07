import { useEffect, useState } from 'react'
import { useAccount } from 'wagmi'
import { Check, Link2 } from 'lucide-react'
import { toast } from 'sonner'
import { getShareBase } from '@/lib/share'

export function ShareLinkCard() {
  const { address } = useAccount()
  const [base, setBase] = useState<string>()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true
    void getShareBase().then((url) => {
      if (active) setBase(url)
    })
    return () => {
      active = false
    }
  }, [])

  if (!address) return null
  const link = base ? `${base}/?to=${address}` : undefined

  const copy = async () => {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Could not copy. Select the link and copy it manually.')
    }
  }

  return (
    <section className="glass-card depth-card rounded-3xl p-5">
      <div className="flex items-center gap-1.5">
        <Link2 className="size-3.5" style={{ color: 'var(--muted)' }} />
        <h2 className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
          Your tip link
        </h2>
      </div>
      <p className="mono mt-2 break-all text-xs" style={{ color: 'var(--ink-2)' }}>
        {link ?? 'Preparing link...'}
      </p>
      <button
        type="button"
        onClick={() => void copy()}
        disabled={!link}
        className="chip-3d mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold disabled:opacity-40"
      >
        {copied ? (
          <>
            <Check className="size-4" style={{ color: 'var(--success)' }} /> Copied
          </>
        ) : (
          'Copy link'
        )}
      </button>
    </section>
  )
}
