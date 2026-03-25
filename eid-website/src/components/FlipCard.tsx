import { useRef, useState, type RefObject } from "react";
import { motion, type MotionValue } from "framer-motion";
import { twMerge } from "tailwind-merge";

type Bounds = { top: number; left: number; right: number; bottom: number }

interface Props {
    containerRef: RefObject<HTMLDivElement | null>;
    dragConstraints?: Bounds | null;
    src: string;
    rotate: string;
    className?: string;
    x: MotionValue<number>;
    y: MotionValue<number>;
    initialZ?: number;
}

const THRESHOLD = 80;

const FlipCard = ({ containerRef, src, rotate, className, x, y, initialZ = 0 }: Props) => {
    const [flip, setFlip] = useState(true);
    const [zIndex, setZIndex] = useState(initialZ);
    const [expanded, setExpanded] = useState(false);
    const lastTapTime = useRef(0);
    const cardRef = useRef<HTMLDivElement | null>(null);

    const updateZIndex = () => {
        const els = document.querySelectorAll(".drag-elements");
        let maxZIndex = -Infinity;
        els.forEach((el) => {
            let z = parseInt(window.getComputedStyle(el).getPropertyValue("z-index"));
            if (!isNaN(z) && z > maxZIndex) maxZIndex = z;
        });
        setZIndex(maxZIndex + 1);
    };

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
            style={{ x, y }}
            animate={{
                rotate: expanded ? '0deg' : rotate,
                zIndex,
                scale: expanded ? 1.15 : 1,
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={twMerge('drag-elements absolute w-24 md:w-54 h-32 md:h-72', className)}
        >
            <motion.div
                style={{ backfaceVisibility: "hidden" }}
                className='absolute flex items-center aspect-3/4 p-1 md:p-3 bg-white'
                transition={{ duration: 0.7 }}
                animate={{ rotateY: flip ? 0 : 180 }}
                onClick={(e) => { e.stopPropagation(); setFlip((prev) => !prev) }}
            >
                <span className="text-sm md:text-lg text-center text-[#A1444F]" style={{ fontFamily: "'Archivo', sans-serif", fontWeight: "normal" }}>
                    If you were an iftari item you would be...
                </span>
            </motion.div>
            <motion.div
                style={{ backfaceVisibility: "hidden" }}
                className='absolute aspect-3/4 p-0.5 md:p-1 bg-white'
                initial={{ rotateY: 180 }}
                animate={{ rotateY: flip ? 180 : 0 }}
                transition={{ duration: 0.7 }}
                onClick={(e) => { e.stopPropagation(); setFlip((prev) => !prev) }}
            >
                <motion.img
                    src={src}
                    className="w-full h-full pointer-events-none"
                />
            </motion.div>
        </motion.div>
    );
}

export default FlipCard;
