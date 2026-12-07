import { useReadContract } from 'wagmi'
import { Heart } from 'lucide-react'
import type { Address } from 'viem'
import { TIPJAR_ADDRESS, TIP_CHAIN_ID, tipJarAbi } from '@/contracts/tipJar'
import { Amount, gasTokenDecimalsFor, gasTokenToUsdc } from '@/onchain-money'
import { shortAddress } from '@/lib/format'
import { TiltCard } from '@/components/TiltCard'
import { Coin3D } from '@/components/Coin3D'

interface Props {
  recipient: Address | undefined
}

export function RecipientCard({ recipient }: Props) {
  const enabled = Boolean(recipient && TIPJAR_ADDRESS)
  const total = useReadContract({
    address: TIPJAR_ADDRESS,
    abi: tipJarAbi,
    functionName: 'totalReceived',
    args: recipient ? [recipient] : undefined,
    chainId: TIP_CHAIN_ID,
    query: { enabled, refetchInterval: 20_000 },
  })
  const count = useReadContract({
    address: TIPJAR_ADDRESS,
    abi: tipJarAbi,
    functionName: 'tipCount',
    args: recipient ? [recipient] : undefined,
    chainId: TIP_CHAIN_ID,
    query: { enabled, refetchInterval: 20_000 },
  })

  // totalReceived is the native 18-decimal view of USDC; show it in the 6-decimal ERC-20 view.
  const totalUsdc =
    total.data !== undefined
      ? gasTokenToUsdc(TIP_CHAIN_ID, Amount.fromRaw(total.data, gasTokenDecimalsFor(TIP_CHAIN_ID))).toFixed(2)
      : undefined

  return (
    <TiltCard>
      <div className="relative rounded-[28px]">
        {/* Glass slab sits at the back; content floats above it. */}
        <div
          className="glass-card absolute inset-0 rounded-[28px]"
          style={{
            background:
              'linear-gradient(145deg, rgba(255,255,255,0.9) 0%, rgba(235,243,255,0.7) 55%, rgba(255,244,226,0.7) 100%)',
          }}
        />
        <div className="relative flex items-center justify-between gap-3 p-6" style={{ transform: 'translateZ(30px)' }}>
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-1.5">
              <div className="flex size-5 items-center justify-center rounded-md" style={{ background: 'rgba(26,128,71,0.12)' }}>
                <Heart className="size-3" style={{ color: 'var(--success)' }} />
              </div>
              <span className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                Tips received
              </span>
            </div>

            {recipient ? (
              <>
                <div className="flex items-baseline gap-1.5">
                  <span className="display text-5xl font-bold tabular-nums" style={{ textShadow: '0 6px 14px rgba(18,45,69,0.18)' }}>
                    {total.isLoading ? '...' : (totalUsdc ?? '0.00')}
                  </span>
                  <span className="text-base font-medium" style={{ color: 'var(--subtle)' }}>
                    USDC
                  </span>
                </div>
                <p className="mt-2 text-xs" style={{ color: 'var(--muted)' }}>
                  <span className="mono">{shortAddress(recipient)}</span>
                  {count.data !== undefined && (
                    <span className="tabular-nums">
                      {' · '}
                      {count.data.toString()} {count.data === 1n ? 'tip' : 'tips'}
                    </span>
                  )}
                </p>
              </>
            ) : (
              <p className="max-w-[16rem] text-sm text-pretty" style={{ color: 'var(--muted)' }}>
                Paste a wallet address below, or open a tip link someone shared with you.
              </p>
            )}
          </div>

          <div className="shrink-0" style={{ transform: 'translateZ(60px)' }}>
            <Coin3D size={104} />
          </div>
        </div>
      </div>
    </TiltCard>
  )
}
