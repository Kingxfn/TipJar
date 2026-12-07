import { useMemo } from 'react'
import { Trophy } from 'lucide-react'
import type { Address } from 'viem'
import { useTips } from '@/hooks/useTips'
import { TIP_CHAIN_ID } from '@/contracts/tipJar'
import { Amount, gasTokenDecimalsFor, gasTokenToUsdc } from '@/onchain-money'
import { shortAddress } from '@/lib/format'

const MEDALS = [
  { bg: 'linear-gradient(145deg, #ffe08a, #d9a21b)', lip: '#a87a0c' },
  { bg: 'linear-gradient(145deg, #eef1f6, #aab3c2)', lip: '#7d8696' },
  { bg: 'linear-gradient(145deg, #f2c19b, #c27b45)', lip: '#8f552a' },
]

export function TopTippers({ recipient }: { recipient: Address | undefined }) {
  const { data } = useTips(recipient)

  const ranked = useMemo(() => {
    const totals = new Map<Address, bigint>()
    for (const tip of data?.tips ?? []) {
      totals.set(tip.from, (totals.get(tip.from) ?? 0n) + tip.amount)
    }
    return [...totals.entries()]
      .sort((a, b) => (a[1] === b[1] ? 0 : a[1] > b[1] ? -1 : 1))
      .slice(0, 3)
  }, [data])

  if (!recipient || ranked.length === 0) return null

  const top = ranked[0][1]

  return (
    <section className="glass-card depth-card rounded-3xl p-5">
      <div className="flex items-center gap-1.5">
        <Trophy className="size-3.5" style={{ color: 'var(--muted)' }} />
        <h2 className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
          Top tippers
        </h2>
      </div>
      <p className="mt-0.5 text-xs" style={{ color: 'var(--subtle)' }}>
        From recent tips
      </p>

      <ol className="mt-3 space-y-3">
        {ranked.map(([from, amount], index) => {
          const usdc = gasTokenToUsdc(
            TIP_CHAIN_ID,
            Amount.fromRaw(amount, gasTokenDecimalsFor(TIP_CHAIN_ID)),
          ).toFixed(2)
          const share = top === 0n ? 0 : Number((amount * 100n) / top)
          const medal = MEDALS[index]
          return (
            <li key={from} className="flex items-center gap-3">
              <span
                className="display flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                style={{
                  background: medal.bg,
                  color: '#122d45',
                  boxShadow: `0 1px 0 rgba(255,255,255,0.7) inset, 0 3px 0 ${medal.lip}, 0 6px 10px rgba(18,45,69,0.18)`,
                }}
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="mono text-xs" style={{ color: 'var(--ink-2)' }}>
                    {shortAddress(from)}
                  </span>
                  <span className="display text-sm font-semibold tabular-nums">{usdc} USDC</span>
                </div>
                <div className="glass-inset mt-1.5 h-2 overflow-hidden rounded-full">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${share}%`,
                      background: 'linear-gradient(180deg, #5fa8f0, #1061a6)',
                      boxShadow: '0 1px 0 rgba(255,255,255,0.5) inset',
                    }}
                  />
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
