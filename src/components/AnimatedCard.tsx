
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

type AnimatedCardProps = {
  children: ReactNode
  className?: string
  delay?: number
}

export default function AnimatedCard({
  children,
  className = '',
  delay = 0,
}: AnimatedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 25, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.65,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{
        y: -5,
        transition: { duration: 0.25 },
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
