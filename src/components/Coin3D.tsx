import { TokenUSDC } from '@web3icons/react'

const THICKNESS_LAYERS = 14
const LAYER_GAP_PX = 1.4

interface Props {
  size?: number
}

/**
 * A spinning USDC coin built from CSS 3D transforms: two faces and a stack of
 * thin discs that form the rim. Purely decorative.
 */
export function Coin3D({ size = 112 }: Props) {
  const half = (THICKNESS_LAYERS * LAYER_GAP_PX) / 2
  const disc = {
    width: size,
    height: size,
    borderRadius: '50%',
    position: 'absolute' as const,
    inset: 0,
  }

  return (
    <div aria-hidden="true" className="scene" style={{ width: size, height: size }}>
      <div className="coin-float preserve-3d" style={{ width: size, height: size }}>
        <div className="coin-spin preserve-3d" style={{ width: size, height: size, position: 'relative' }}>
          {Array.from({ length: THICKNESS_LAYERS }, (_, index) => (
            <div
              key={index}
              style={{
                ...disc,
                background: index % 2 === 0 ? '#0b4a82' : '#1061a6',
                transform: `translateZ(${(index * LAYER_GAP_PX - half).toFixed(2)}px)`,
              }}
            />
          ))}
          <Face size={size} z={half + 0.5} flip={false} />
          <Face size={size} z={half + 0.5} flip />
        </div>
        <div
          style={{
            position: 'absolute',
            left: '12%',
            right: '12%',
            bottom: -26,
            height: 14,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(18,45,69,0.28) 0%, transparent 70%)',
            filter: 'blur(4px)',
          }}
        />
      </div>
    </div>
  )
}

function Face({ size, z, flip }: { size: number; z: number; flip: boolean }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        width: size,
        height: size,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 30% 25%, #5fa8f0 0%, #1061a6 55%, #0b3f70 100%)',
        boxShadow: 'inset 0 0 0 4px rgba(255,255,255,0.35), inset 0 -8px 16px rgba(0,0,0,0.25)',
        backfaceVisibility: 'hidden',
        transform: flip ? `rotateY(180deg) translateZ(${z}px)` : `translateZ(${z}px)`,
      }}
    >
      <TokenUSDC variant="mono" size={Math.round(size * 0.52)} color="#ffffff" />
    </div>
  )
}
