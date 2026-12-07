import { parseAbi, isAddress, type Address } from 'viem'
import { arcTestnet } from 'viem/chains'

export const TIP_CHAIN_ID = arcTestnet.id

const rawAddress = import.meta.env.VITE_TIPJAR_ADDRESS as string | undefined
const rawBlock = import.meta.env.VITE_TIPJAR_DEPLOY_BLOCK as string | undefined

export const TIPJAR_ADDRESS: Address | undefined =
  rawAddress && isAddress(rawAddress) ? rawAddress : undefined

export const TIPJAR_DEPLOY_BLOCK: bigint = rawBlock ? BigInt(rawBlock) : 0n

export const MAX_MESSAGE_BYTES = 140

export const tipJarAbi = parseAbi([
  'function tip(address to, string message) payable',
  'function totalReceived(address) view returns (uint256)',
  'function tipCount(address) view returns (uint256)',
  'event Tipped(address indexed to, address indexed from, uint256 amount, string message)',
])
