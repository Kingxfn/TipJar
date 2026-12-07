import { ExternalLink } from 'lucide-react'
import type { Address } from 'viem'
import { useTips } from '@/hooks/useTips'
import { TIP_CHAIN_ID } from '@/contracts/tipJar'
import { buildTxExplorerUrl } from '@/onchain-facts'
import { Amount, gasTokenDecimalsFor, gasTokenToUsdc } from '@/onchain-money'
import { shortAddress } from '@/lib/format'

export function TipFeed({ recipient }: { recipient: Address | undefined }) {
  const { data, isLoading, isError } = useTips(recipient)

  return (
    <section className="glass-card depth-card rounded-3xl p-5">
      <h2 className="display text-base font-semibold">Recent tips</h2>

      <div className="mt-3 space-y-2">
        {!recipient && <Empty text="Pick a recipient to see their tips." />}
        {recipient && isLoading && <Empty text="Loading tips..." />}
        {recipient && isError && <Empty text="Could not load tips. Retrying." />}
        {recipient && data && data.tips.length === 0 && <Empty text="No tips yet. Be the first." />}
        {data?.tips.map((tip) => {
          const usdc = gasTokenToUsdc(
            TIP_CHAIN_ID,
            Amount.fromRaw(tip.amount, gasTokenDecimalsFor(TIP_CHAIN_ID)),
          ).toFixed(2)
          return (
            <div key={`${tip.txHash}-${tip.blockNumber}`} className="glass-inner rounded-2xl p-3.5 shadow-[0_6px_14px_rgba(18,45,69,0.06)]">
              <div className="flex items-center justify-between gap-3">
                <span className="mono text-xs" style={{ color: 'var(--muted)' }}>
                  {shortAddress(tip.from)}
                </span>
                <span className="display text-sm font-semibold tabular-nums" style={{ color: 'var(--success)' }}>
                  +{usdc} USDC
                </span>
              </div>
              {tip.message && (
                <p className="mt-1.5 break-words text-sm text-pretty" style={{ color: 'var(--ink-2)' }}>
                  {tip.message}
                </p>
              )}
              <a
                href={buildTxExplorerUrl(TIP_CHAIN_ID, tip.txHash)}
                target="_blank"
                rel="noreferrer"
                className="mt-1.5 inline-flex items-center gap-1 text-xs"
                style={{ color: 'var(--accent-hover)' }}
              >
                Transaction <ExternalLink className="size-3" />
              </a>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Empty({ text }: { text: string }) {
  return (
    <p className="py-3 text-center text-sm" style={{ color: 'var(--subtle)' }}>
      {text}
    </p>
  )
}
