export const shortAddress = (address: string) => `${address.slice(0, 6)}...${address.slice(-4)}`

export function parseOnchainError(error: unknown): string {
  const message = (error instanceof Error ? error.message : typeof error === 'string' ? error : '').toLowerCase()
  if (message.includes('user rejected') || message.includes('user denied')) return 'Transaction cancelled.'
  if (message.includes('insufficient funds') || message.includes('exceeds balance')) {
    return 'Not enough USDC. Use "Get test USDC" in the sidebar, then try again.'
  }
  if (message.includes('selftip')) return 'You cannot tip yourself.'
  if (message.includes('reverted')) return 'Transaction failed. The recipient may not accept USDC transfers.'
  if (message.includes('network') || message.includes('timeout')) return 'Network issue. Check your connection and retry.'
  return 'Something went wrong. Please try again.'
}
