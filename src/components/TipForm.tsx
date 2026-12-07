import { useEffect, useMemo, useState } from 'react'
import { erc20Abi, type Address } from 'viem'
import {
  useAccount,
  useReadContract,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from 'wagmi'
import { ConnectKitButton } from 'connectkit'
import { ExternalLink, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { MAX_MESSAGE_BYTES, TIPJAR_ADDRESS, TIP_CHAIN_ID, tipJarAbi } from '@/contracts/tipJar'
import { buildTxExplorerUrl, getUsdc } from '@/onchain-facts'
import { Amount, AmountError, parseAmount, usdcDecimalsFor, usdcToGasToken } from '@/onchain-money'
import { parseOnchainError } from '@/lib/format'

const QUICK_AMOUNTS = ['1', '5', '10']
const encoder = new TextEncoder()

interface Props {
  recipient: Address | undefined
  onTipped: () => void
}

export function TipForm({ recipient, onTipped }: Props) {
  const { address, chainId, isConnected } = useAccount()
  const { switchChain, isPending: isSwitching } = useSwitchChain()
  const [amount, setAmount] = useState('1')
  const [message, setMessage] = useState('')

  const { writeContract, data: hash, isPending, reset } = useWriteContract()
  const receipt = useWaitForTransactionReceipt({ hash })

  const usdc = getUsdc(TIP_CHAIN_ID)
  const balance = useReadContract({
    address: usdc?.address as Address | undefined,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    chainId: TIP_CHAIN_ID,
    query: { enabled: Boolean(address && usdc), refetchInterval: 30_000 },
  })

  const parsed = useMemo(() => {
    try {
      const value = parseAmount(TIP_CHAIN_ID, amount)
      return value.isPositive() ? value : undefined
    } catch (error) {
      if (error instanceof AmountError) return undefined
      throw error
    }
  }, [amount])

  const messageBytes = encoder.encode(message).length
  const isSelf = Boolean(address && recipient && address.toLowerCase() === recipient.toLowerCase())
  const wrongChain = isConnected && chainId !== TIP_CHAIN_ID
  const insufficient = Boolean(parsed && balance.data !== undefined && balance.data < parsed.raw)
  const isConfirming = Boolean(hash) && receipt.isLoading
  const busy = isPending || isConfirming

  useEffect(() => {
    if (!receipt.isSuccess) return
    toast.success('Tip sent')
    onTipped()
    void balance.refetch()
    setMessage('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [receipt.isSuccess])

  const send = () => {
    if (!recipient || !parsed || !TIPJAR_ADDRESS) return
    if (wrongChain) {
      switchChain({ chainId: TIP_CHAIN_ID })
      return
    }
    reset()
    writeContract(
      {
        address: TIPJAR_ADDRESS,
        abi: tipJarAbi,
        functionName: 'tip',
        args: [recipient, message.trim()],
        // On Arc, msg.value is the native 18-decimal view of the same USDC pool.
        value: usdcToGasToken(TIP_CHAIN_ID, parsed).raw,
        chainId: TIP_CHAIN_ID,
      },
      { onError: (error) => toast.error(parseOnchainError(error)) },
    )
  }

  const disabledReason = !recipient
    ? 'Choose who to tip'
    : isSelf
      ? 'You cannot tip yourself'
      : !parsed
        ? 'Enter an amount'
        : messageBytes > MAX_MESSAGE_BYTES
          ? 'Message too long'
          : insufficient
            ? 'Not enough USDC'
            : undefined

  const balanceLabel =
    balance.data !== undefined
      ? Amount.fromRaw(balance.data, usdcDecimalsFor(TIP_CHAIN_ID)).toFixed(2)
      : undefined

  return (
    <section className="glass-card depth-card rounded-3xl p-5">
      <div className="glass-inset rounded-2xl p-4">
        <input
          inputMode="decimal"
          value={amount}
          aria-label="Tip amount in USDC"
          onChange={(event) => {
            const value = event.target.value.replace(/[^0-9.]/g, '')
            if (/^\d*\.?\d*$/.test(value)) setAmount(value)
          }}
          placeholder="0.00"
          className="display w-full bg-transparent text-4xl font-bold tabular-nums outline-none placeholder:text-slate-300"
        />
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs" style={{ color: 'var(--subtle)' }}>
            USDC
          </span>
          <span className="text-xs tabular-nums" style={{ color: 'var(--muted)' }}>
            {balanceLabel ? `Balance: ${balanceLabel}` : 'Connect to see balance'}
          </span>
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        {QUICK_AMOUNTS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setAmount(value)}
            aria-pressed={amount === value}
            className="chip-3d min-h-11 flex-1 rounded-xl text-sm font-semibold tabular-nums"
          >
            {value}
          </button>
        ))}
      </div>

      <div className="glass-inset mt-3 rounded-2xl p-4">
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={2}
          placeholder="Add a message (optional)"
          aria-label="Tip message"
          className="w-full resize-none bg-transparent text-sm outline-none placeholder:text-slate-400"
        />
        <div className="mt-1 text-right text-xs tabular-nums" style={{ color: messageBytes > MAX_MESSAGE_BYTES ? 'var(--danger)' : 'var(--subtle)' }}>
          {messageBytes}/{MAX_MESSAGE_BYTES}
        </div>
      </div>

      {!isConnected ? (
        <ConnectKitButton.Custom>
          {({ show }) => (
            <button
              type="button"
              onClick={show}
              className="btn-3d mt-5 min-h-12 w-full rounded-2xl text-sm font-semibold"
            >
              Connect Wallet
            </button>
          )}
        </ConnectKitButton.Custom>
      ) : (
        <button
          type="button"
          onClick={send}
          disabled={busy || isSwitching || (!wrongChain && Boolean(disabledReason))}
          className="btn-3d mt-5 min-h-12 w-full rounded-2xl text-sm font-semibold"
        >
          {wrongChain ? (
            'Switch to Arc Testnet'
          ) : isPending ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="size-4 animate-spin" /> Confirm in wallet...
            </span>
          ) : isConfirming ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="size-4 animate-spin" /> Confirming...
            </span>
          ) : (
            (disabledReason ?? `Send ${amount} USDC`)
          )}
        </button>
      )}

      {receipt.isSuccess && hash && (
        <a
          href={buildTxExplorerUrl(TIP_CHAIN_ID, hash)}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold"
          style={{ color: 'var(--accent-hover)' }}
        >
          Confirmed. View transaction <ExternalLink className="size-3" />
        </a>
      )}
    </section>
  )
}
