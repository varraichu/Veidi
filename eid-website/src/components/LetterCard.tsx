import { useRef, useState, type RefObject } from 'react'
import { motion, type MotionValue } from 'framer-motion'
import { twMerge } from 'tailwind-merge'
import ClosedLetter from '../assets/closed_letter.svg'
import OpenLetter from '../assets/OpenLetter.png'

type Bounds = { top: number; left: number; right: number; bottom: number }

interface Props {
  containerRef: RefObject<HTMLDivElement | null>
  dragConstraints?: Bounds | null
  isOpen: boolean
  note: string
  rotate: string
  className?: string
  x: MotionValue<number>
  y: MotionValue<number>
  initialZ?: number
}

const THRESHOLD = 80;

const LetterCard = ({ containerRef, isOpen, note, rotate, className, x, y, initialZ = 0 }: Props) => {
  const [zIndex, setZIndex] = useState(initialZ);
  const [expanded, setExpanded] = useState(false);
  const lastTapTime = useRef(0);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const updateZIndex = () => {
    const els = document.querySelectorAll('.drag-elements')
    let maxZIndex = -Infinity
    els.forEach((el) => {
      const z = parseInt(window.getComputedStyle(el).getPropertyValue('z-index'))
      if (!isNaN(z) && z > maxZIndex) maxZIndex = z
    })
    setZIndex(maxZIndex + 1)
  }

  const clampToBounds = () => {
    const container = containerRef.current;
    const card = cardRef.current;
    if (!container || !card) return;

    const containerRect = container.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();

    const naturalLeft = cardRect.left - x.get() - containerRect.left;
    const naturalTop = cardRect.top - y.get() - containerRect.top;

    const currentX = x.get();
    const currentY = y.get();

    const minX = -naturalLeft;
    const maxX = containerRect.width - naturalLeft - cardRect.width;
    const maxY = containerRect.height - naturalTop - cardRect.height;
    // Top is unconstrained

    const clampedX = Math.min(Math.max(currentX, minX), maxX);
    const clampedY = Math.min(currentY, maxY);

    if (clampedX !== currentX) x.set(clampedX);
    if (clampedY !== currentY) y.set(clampedY);
  };

  const handleDrag = () => {
    clampToBounds();
    const dist = Math.sqrt(x.get() ** 2 + y.get() ** 2);
    setExpanded(dist > THRESHOLD);
  };

  const sendToBack = () => {
    const els = document.querySelectorAll('.drag-elements')
    let minZIndex = Infinity
    els.forEach((el) => {
      const z = parseInt(window.getComputedStyle(el).getPropertyValue('z-index'))
      if (!isNaN(z) && z < minZIndex) minZIndex = z
    })
    setZIndex(minZIndex - 1)
  }

  const handleTap = () => {
    const now = Date.now()
    if (now - lastTapTime.current < 300) {
      sendToBack()
      lastTapTime.current = 0
    } else {
      lastTapTime.current = now
    }
  }

  return (
    <motion.div
      ref={cardRef}
      onMouseDown={updateZIndex}
      onTouchStart={updateZIndex}
      onTap={handleTap}
      onContextMenu={(e) => { e.preventDefault(); sendToBack(); }}
      onDrag={handleDrag}
      onDragEnd={() => setExpanded(false)}
      drag
      dragConstraints={false}
      dragElastic={0}
      dragMomentum={false}
      style={{ x, y, zIndex, }}
      animate={{
        rotate: expanded ? '0deg' : rotate,
        scale: expanded ? 1.15 : 1,
      }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={twMerge('drag-elements absolute', className)}
    >
      <img
        src={isOpen ? OpenLetter : ClosedLetter}
        alt={isOpen ? 'Open letter' : 'Closed letter'}
        className="w-full h-full pointer-events-none select-none"
        draggable={false}
      />
      <div
        className={twMerge(
          'absolute inset-0 flex items-center justify-center pointer-events-none w-10/12 md:w-10/12 p-2',
          isOpen ? 'items-start justify-start left-[6%] top-[5%] ' : 'items-start justify-start left-[4%] top-[9%] -rotate-5'
        )}
      >
        <p
          className={twMerge(
            'text-left text-[#76695f] leading-snug',
            isOpen
              ? 'text-xs md:text-lg italic whitespace-pre-wrap wrap-break-word'
              : 'text-xs md:text-lg italic whitespace-pre-wrap opacity-80'
          )}
          style={{ fontFamily: "'Noto Serif Display', serif", fontWeight: 300 }}
        >
          {note}
        </p>
        {isOpen && (
          <p
            className="absolute bottom-8 right-0 text-right text-xs md:text-base italic text-[#76695f] opacity-80 leading-snug"
            style={{ fontFamily: "'Noto Serif Display', serif", fontWeight: 300 }}
          >
            With Love,{'\n'}Varraichu
          </p>
        )}
      </div>
    </motion.div>
  )
}

export default LetterCard;
