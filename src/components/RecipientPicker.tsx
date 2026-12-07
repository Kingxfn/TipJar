import { useState } from 'react'
import { isAddress, type Address } from 'viem'
import { useAccount } from 'wagmi'

interface Props {
  recipient: Address | undefined
  onChange: (address: Address | undefined) => void
}

export function RecipientPicker({ recipient, onChange }: Props) {
  const { address } = useAccount()
  const [value, setValue] = useState(recipient ?? '')
  const trimmed = value.trim()
  const invalid = trimmed.length > 0 && !isAddress(trimmed)

  const update = (next: string) => {
    setValue(next)
    const clean = next.trim()
    onChange(isAddress(clean) ? clean : undefined)
  }

  return (
    <section className="glass-card depth-card rounded-3xl p-5">
      <label htmlFor="recipient" className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
        Who are you tipping?
      </label>
      <input
        id="recipient"
        value={value}
        onChange={(event) => update(event.target.value)}
        placeholder="0x... wallet address"
        spellCheck={false}
        autoComplete="off"
        className="glass-inset mono mt-2 min-h-11 w-full rounded-xl px-3 text-sm outline-none focus:border-[var(--focus)]"
        aria-invalid={invalid}
      />
      {invalid && (
        <p className="mt-1.5 text-xs" style={{ color: 'var(--danger)' }}>
          That is not a valid wallet address.
        </p>
      )}
      {address && address.toLowerCase() !== trimmed.toLowerCase() && (
        <button
          type="button"
          onClick={() => update(address)}
          className="mt-2 text-xs font-semibold"
          style={{ color: 'var(--accent-hover)' }}
        >
          View my own jar
        </button>
      )}
    </section>
  )
}
