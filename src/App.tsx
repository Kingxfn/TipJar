import { useCallback, useState } from 'react'
import { isAddress, type Address } from 'viem'
import { useQueryClient } from '@tanstack/react-query'
import { ConnectKitButton } from 'connectkit'
import { TokenUSDC } from '@web3icons/react'
import { RecipientCard } from '@/components/RecipientCard'
import { RecipientPicker } from '@/components/RecipientPicker'
import { TipForm } from '@/components/TipForm'
import { TipFeed } from '@/components/TipFeed'
import { TopTippers } from '@/components/TopTippers'
import { ShareLinkCard } from '@/components/ShareLinkCard'
import { TIPJAR_ADDRESS } from '@/contracts/tipJar'

function initialRecipient(): Address | undefined {
  const to = new URLSearchParams(window.location.search).get('to')
  return to && isAddress(to) ? to : undefined
}

export default function App() {
  const queryClient = useQueryClient()
  const [recipient, setRecipient] = useState<Address | undefined>(initialRecipient)

  const changeRecipient = useCallback((next: Address | undefined) => {
    setRecipient(next)
    const url = new URL(window.location.href)
    if (next) url.searchParams.set('to', next)
    else url.searchParams.delete('to')
    window.history.replaceState(null, '', url)
  }, [])

  const refresh = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ['tips'] })
    void queryClient.invalidateQueries({ queryKey: ['readContract'] })
  }, [queryClient])

  return (
    <div className="relative min-h-dvh overflow-hidden px-4 pb-24 pt-5">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="blob-drift absolute"
          style={{
            top: '4%',
            left: '-8%',
            width: 320,
            height: 320,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(133,177,237,0.34) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
        <div
          className="blob-drift absolute"
          style={{
            bottom: '6%',
            right: '-6%',
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,205,131,0.30) 0%, transparent 70%)',
            filter: 'blur(58px)',
            animationDelay: '-6s',
          }}
        />
      </div>
      <div className="relative z-10 mx-auto max-w-md space-y-5">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TokenUSDC variant="branded" size={28} />
            <div>
              <h1 className="display text-xl font-bold text-balance">Tip Jar</h1>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                USDC tips on Arc Testnet
              </p>
            </div>
          </div>
          <ConnectKitButton />
        </header>

        {!TIPJAR_ADDRESS && (
          <p className="glass-card rounded-2xl p-4 text-sm" style={{ color: 'var(--danger)' }}>
            The tip jar contract address is not configured.
          </p>
        )}

        <RecipientCard recipient={recipient} />
        <RecipientPicker recipient={recipient} onChange={changeRecipient} />
        <TipForm recipient={recipient} onTipped={refresh} />
        <TopTippers recipient={recipient} />
        <TipFeed recipient={recipient} />
        <ShareLinkCard />
      </div>
    </div>
  )
}
