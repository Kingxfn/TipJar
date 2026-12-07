import type { PointerEvent, ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'

interface Props {
  children: ReactNode
  className?: string
}

/**
 * Wraps content in a perspective scene that leans toward the pointer.
 * Children can sit at different depths with `translateZ`, because the card
 * itself carries no filter that would flatten them.
 */
export function TiltCard({ children, className }: Props) {
  const reduced = useReducedMotion()
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [8, -8]), { stiffness: 180, damping: 18 })
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-10, 10]), { stiffness: 180, damping: 18 })

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType === 'touch') return
    const rect = event.currentTarget.getBoundingClientRect()
    px.set((event.clientX - rect.left) / rect.width - 0.5)
    py.set((event.clientY - rect.top) / rect.height - 0.5)
  }

  const reset = () => {
    px.set(0)
    py.set(0)
  }

  return (
    <div className="scene" onPointerMove={onMove} onPointerLeave={reset}>
      <motion.div className={`preserve-3d ${className ?? ''}`} style={{ rotateX, rotateY }}>
        {children}
      </motion.div>
    </div>
  )
}
