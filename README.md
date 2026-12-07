# Arc Tip Jar

A small USDC tip jar on Arc Testnet. Connect a wallet, pick who to tip, add an optional message, and send USDC. Each wallet also gets a shareable tip link so others can tip it. The page shows a 3D hero with the total received, a top tippers list, and a feed of recent tips.

Built with [Arc Studio](https://studio.arc.io)

## Tech stack

- React, Vite, TypeScript, Tailwind CSS
- wagmi, viem, ConnectKit
- Solidity and Foundry (contract in `contracts/TipJar.sol`)
- Arc Testnet, USDC

## Development

Prerequisites: [Bun](https://bun.sh).

```bash
bun install
bun run dev
```

Environment variables (public values only):

- `VITE_TIPJAR_ADDRESS`: address of the deployed tip jar contract.
- `VITE_TIPJAR_DEPLOY_BLOCK`: block the contract was deployed in, used as the start of the tips feed.

Other commands: `bun run check` (lint and typecheck), `bun run contracts:build`, `bun run contracts:test`.
