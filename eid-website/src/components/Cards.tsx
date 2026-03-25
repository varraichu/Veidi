import { useRef, useEffect } from 'react'
import { useMotionValue, animate } from 'framer-motion'
import Card from './Card'
import LetterCard from './LetterCard'
import DairyMilk from '../assets/DairyMilk.png'
import FlipCard from './FlipCard'
import { twMerge } from 'tailwind-merge'

interface Friend {
  name: string
  note: string
  photos: string[]
}

interface Props {
  isOpen: boolean
  friend: Friend
}

const Cards = ({ isOpen, friend }: Props) => {
  const containerRef = useRef<HTMLDivElement | null>(null)

  const dairyX = useMotionValue(0)
  const dairyY = useMotionValue(0)
  const photoX = useMotionValue(0)
  const photoY = useMotionValue(0)
  const money1X = useMotionValue(0)
  const money1Y = useMotionValue(0)
  const closedLetterX = useMotionValue(0)
  const closedLetterY = useMotionValue(0)
  const openLetterX = useMotionValue(0)
  const openLetterY = useMotionValue(0)
  const flipX = useMotionValue(0)
  const flipY = useMotionValue(0)

  useEffect(() => {
    const springConfig = { type: 'spring', stiffness: 300, damping: 30 } as const

    dairyX.set(0); dairyY.set(0)
    photoX.set(0); photoY.set(0)
    money1X.set(0); money1Y.set(0)
    closedLetterX.set(0); closedLetterY.set(0)
    openLetterX.set(0); openLetterY.set(0)
    flipX.set(0); flipY.set(0)

    animate(dairyX, 0, springConfig)
    animate(dairyY, 0, springConfig)
    animate(photoX, 0, springConfig)
    animate(photoY, 0, springConfig)
    animate(money1X, 0, springConfig)
    animate(money1Y, 0, springConfig)
    animate(flipX, 0, springConfig)
    animate(flipY, 0, springConfig)
  }, [isOpen])

  const fullNote = `Eid Mubarak ${friend.name}!\n\n${friend.note}`
  const truncatedNote =
    fullNote.length > 60 ? fullNote.slice(0, 60) + '…' : fullNote

  const photo1 = friend.photos[0] ?? ''
  const photo2 = friend.photos[1] ?? ''
  const money1 = friend.photos[3] ?? ''

  return (
    <div ref={containerRef} className='absolute m-3 md:m-7 inset-0 z-10 md:top-8'>

      {/* Dairy Milk — mobile size up from w-24 to w-28 */}
      <Card
        src={DairyMilk}
        alt='Dairy Milks'
        containerRef={containerRef}
        initialZ={3}
        rotate='5deg'
        x={dairyX}
        y={dairyY}
        className={
          isOpen
            ? 'w-28 md:w-44 top-[22%] left-[66%] md:top-[25%] md:left-[66%]'
            : 'w-28 md:w-44 top-[45%] left-[60%] md:top-[45%] md:left-[66%] pointer-events-none'
        }
      />

      {/* Photo 1 — mobile size up from w-48 to w-56 */}
      <Card
        src={photo1}
        alt='Photo'
        containerRef={containerRef}
        initialZ={2}
        rotate='-11deg'
        x={photoX}
        y={photoY}
        className={
          isOpen
            ? 'w-64 md:w-96 top-[22%] -left-[1%] md:top-[23%] md:-left-[1%]'
            : 'w-64 md:w-96 top-[52%] left-[5%] md:top-[50%] md:left-[5%] pointer-events-none'
        }
      />

      <Card
        src={money1}
        alt='money'
        containerRef={containerRef}
        initialZ={2}
        rotate='-70deg'
        x={money1X}
        y={money1Y}
        className={
          isOpen
            ? 'w-60 md:w-96 top-[52%] -left-[1%] md:top-[52%] md:-left-[1%]'
            : 'w-60 md:w-96 top-[60%] left-[5%] md:top-[62%] md:left-[5%] pointer-events-none'
        }
      />

      {/* Closed letter — mobile width unchanged (w-10/12 fills the container naturally) */}
      <LetterCard
        isOpen={false}
        note={truncatedNote}
        containerRef={containerRef}
        initialZ={10}
        rotate='5deg'
        x={closedLetterX}
        y={closedLetterY}
        className={twMerge(
          'w-10/12 top-[45%] left-[10%] md:top-[45%] md:left-[10%]',
          isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-none'
        )}
      />

      {/* Open letter */}
      <LetterCard
        isOpen={true}
        note={fullNote}
        containerRef={containerRef}
        initialZ={1}
        rotate='-5deg'
        x={openLetterX}
        y={openLetterY}
        className={twMerge(
          'w-10/12 -top-[3%] left-[5%] md:-top-[5%] md:left-[5%]',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
      />

      {/* Flip card — mobile size up from w-24 to w-28 */}
      <FlipCard
        src={photo2}
        containerRef={containerRef}
        rotate='3deg'
        initialZ={4}
        x={flipX}
        y={flipY}
        className={
          isOpen
            ? 'w-32 md:w-44 top-[33%] left-[35%] md:top-[35%] md:left-[35%]'
            : 'w-32 md:w-44 top-[52%] left-[35%] md:top-[60%] md:left-[35%] pointer-events-none'
        }
      />
    </div>
  )
}

export default Cards
