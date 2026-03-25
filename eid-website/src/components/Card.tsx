import { useRef, useState, type RefObject } from 'react';
import { motion, type MotionValue } from 'framer-motion';
import { twMerge } from 'tailwind-merge';

type Bounds = { top: number; left: number; right: number; bottom: number }

interface Props {
    containerRef: RefObject<HTMLDivElement | null>;
    dragConstraints?: Bounds | null;
    src: string;
    alt: string;
    rotate: string;
    className?: string;
    x: MotionValue<number>;
    y: MotionValue<number>;
    initialZ?: number;
}

const THRESHOLD = 80;

const Card = ({ containerRef, src, alt, rotate, className, x, y, initialZ = 0 }: Props) => {
    const [zIndex, setZIndex] = useState(initialZ);
    const [expanded, setExpanded] = useState(false);
    const lastTapTime = useRef(0);
    const cardRef = useRef<HTMLImageElement | null>(null);

    const updateZIndex = () => {
        const els = document.querySelectorAll(".drag-elements");
        let maxZIndex = -Infinity;
        els.forEach((el) => {
            let z = parseInt(window.getComputedStyle(el).getPropertyValue("z-index"));
            if (!isNaN(z) && z > maxZIndex) maxZIndex = z;
        });
        setZIndex(maxZIndex + 1);
    };

    // Clamp x/y so the card stays within the container on left, right, and bottom.
    // Top is intentionally unconstrained — cards can fly out the top.
    const clampToBounds = () => {
        const container = containerRef.current;
        const card = cardRef.current;
        if (!container || !card) return;

        const containerRect = container.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();

        // How far the card's natural (CSS-positioned) origin is from the container's origin.
        // x.get() and y.get() are offsets from that natural origin.
        const naturalLeft = cardRect.left - x.get() - containerRect.left;
        const naturalTop = cardRect.top - y.get() - containerRect.top;

        const currentX = x.get();
        const currentY = y.get();

        // Left edge: card's left side must not go past container's left
        const minX = -naturalLeft;
        // Right edge: card's right side must not go past container's right
        const maxX = containerRect.width - naturalLeft - cardRect.width;
        // Bottom edge: card's bottom must not go past container's bottom
        const maxY = containerRect.height - naturalTop - cardRect.height;
        // Top: no constraint (cards can exit freely upward)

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
        <motion.img
            ref={cardRef}
            onMouseDown={updateZIndex}
            onTouchStart={updateZIndex}
            onTap={handleTap}
            onContextMenu={(e) => { e.preventDefault(); sendToBack(); }}
            onDrag={handleDrag}
            onDragEnd={() => setExpanded(false)}
            src={src}
            alt={alt}
            drag
            // No dragConstraints — clamping is handled manually in onDrag
            // so initial CSS positions are never affected on mount/reload
            dragConstraints={false}
            dragElastic={0}
            dragMomentum={false}
            style={{ x, y,}}
            animate={{
                rotate: expanded ? '0deg' : rotate,
                zIndex,
                scale: expanded ? 1.15 : 1,
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={twMerge('drag-elements absolute w-48', className)}
        />
    );
};

export default Card;
