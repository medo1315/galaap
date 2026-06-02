import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  glareEnabled?: boolean;
  tiltAmount?: number;
}

export function TiltCard({ children, className = "", glareEnabled = true, tiltAmount = 15 }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(y, [0, 1], [tiltAmount, -tiltAmount]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(x, [0, 1], [-tiltAmount, tiltAmount]), { stiffness: 300, damping: 30 });

  const glareX = useTransform(x, [0, 1], ["-100%", "200%"]);
  const glareY = useTransform(y, [0, 1], ["-100%", "200%"]);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    x.set(px);
    y.set(py);
  }

  function handleMouseLeave() {
    setIsHovered(false);
    x.set(0.5);
    y.set(0.5);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: "1000px" }}
      className={`relative cursor-pointer ${className}`}
    >
      <div style={{ transform: "translateZ(0)" }}>
        {children}
      </div>

      {/* Glassmorphism glare overlay */}
      {glareEnabled && (
        <motion.div
          className="pointer-events-none absolute inset-0 rounded-sm overflow-hidden"
          style={{ opacity: isHovered ? 1 : 0, transition: "opacity 0.3s" }}
        >
          <motion.div
            className="absolute w-[200%] h-[200%] rounded-full"
            style={{
              left: glareX,
              top: glareY,
              background: "radial-gradient(circle, rgba(255,255,255,0.25) 0%, transparent 60%)",
              transform: "translate(-50%, -50%)",
            }}
          />
        </motion.div>
      )}

      {/* Elevated shadow on hover */}
      <motion.div
        className="absolute inset-0 rounded-sm -z-10"
        animate={{
          boxShadow: isHovered
            ? "0 25px 50px -12px rgba(0,0,0,0.25), 0 0 40px rgba(184,163,128,0.15)"
            : "0 4px 6px -1px rgba(0,0,0,0.1)",
        }}
        transition={{ duration: 0.3 }}
      />
    </motion.div>
  );
}
