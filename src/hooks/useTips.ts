import { useQuery, useQueryClient } from '@tanstack/react-query'
import { usePublicClient } from 'wagmi'
import type { Address } from 'viem'
import {
  TIPJAR_ADDRESS,
  TIPJAR_DEPLOY_BLOCK,
  TIP_CHAIN_ID,
  tipJarAbi,
} from '@/contracts/tipJar'

export interface Tip {
  from: Address
  to: Address
  /** Native 18-decimal view (msg.value). Convert with gasTokenToUsdc before display. */
  amount: bigint
  message: string
  txHash: `0x${string}`
  blockNumber: bigint
}

interface TipsState {
  tips: Tip[]
  /** Last block already scanned, so later polls only ask for new blocks. */
  scannedTo: bigint
}

const LOOKBACK_BLOCKS = 5_000n
const BATCH_BLOCKS = 5_000n
const POLL_MS = 20_000

/**
 * Recent tips received by `recipient`. The first load scans a bounded recent window;
 * every poll after that asks only for blocks newer than the last one scanned,
 * keeping RPC traffic to a single small request per poll.
 */
export function useTips(recipient: Address | undefined) {
  const client = usePublicClient({ chainId: TIP_CHAIN_ID })
  const queryClient = useQueryClient()
  const queryKey = ['tips', recipient]

  return useQuery({
    queryKey,
    enabled: Boolean(client && recipient && TIPJAR_ADDRESS),
    refetchInterval: POLL_MS,
    retry: 1,
    queryFn: async (): Promise<TipsState> => {
      const previous = queryClient.getQueryData<TipsState>(queryKey)
      if (!client || !recipient || !TIPJAR_ADDRESS) return previous ?? { tips: [], scannedTo: 0n }

      const head = await client.getBlockNumber()
      let start: bigint
      if (previous) {
        start = previous.scannedTo + 1n
      } else {
        const floor = head > LOOKBACK_BLOCKS ? head - LOOKBACK_BLOCKS : 0n
        start = floor > TIPJAR_DEPLOY_BLOCK ? floor : TIPJAR_DEPLOY_BLOCK
      }
      if (start > head) return previous ?? { tips: [], scannedTo: head }

      const found: Tip[] = []
      while (start <= head) {
        const end = start + BATCH_BLOCKS - 1n > head ? head : start + BATCH_BLOCKS - 1n
        const logs = await client.getContractEvents({
          address: TIPJAR_ADDRESS,
          abi: tipJarAbi,
          eventName: 'Tipped',
          args: { to: recipient },
          fromBlock: start,
          toBlock: end,
        })
        for (const log of logs) {
          if (!log.args.from || !log.args.to || log.args.amount === undefined) continue
          found.push({
            from: log.args.from,
            to: log.args.to,
            amount: log.args.amount,
            message: log.args.message ?? '',
            txHash: log.transactionHash,
            blockNumber: log.blockNumber,
          })
        }
        start = end + 1n
      }

      const merged = [...found.reverse(), ...(previous?.tips ?? [])]
      return { tips: merged, scannedTo: head }
    },
  })
}
