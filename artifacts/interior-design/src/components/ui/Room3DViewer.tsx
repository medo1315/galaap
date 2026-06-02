import { useRef, useState } from "react";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";

interface Room3DViewerProps {
  image: string;
  className?: string;
  depth?: number;
}

export function Room3DViewer({ image, className = "", depth = 20 }: Room3DViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [depth / 2, -depth / 2]), { stiffness: 100, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-depth / 2, depth / 2]), { stiffness: 100, damping: 20 });

  // Parallax layers
  const bgX = useSpring(useTransform(mouseX, [0, 1], [10, -10]), { stiffness: 100, damping: 20 });
  const bgY = useSpring(useTransform(mouseY, [0, 1], [5, -5]), { stiffness: 100, damping: 20 });

  function handleMove(e: React.MouseEvent) {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  }

  function handleLeave() {
    setIsHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  }

  return (
    <motion.div
      ref={containerRef}
      className={`relative overflow-hidden rounded-sm cursor-grab active:cursor-grabbing ${className}`}
      onMouseMove={handleMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleLeave}
      style={{ perspective: "1200px" }}
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7 }}
    >
      <motion.div
        className="relative w-full h-full"
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Background room image with parallax */}
        <motion.div
          className="absolute inset-0"
          style={{ x: bgX, y: bgY, scale: 1.1 }}
        >
          <img
            src={image}
            alt="3D Room View"
            className="w-full h-full object-cover"
            draggable={false}
          />
        </motion.div>

        {/* Depth layers for 3D effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"
          style={{ transform: "translateZ(20px)" }}
        />

        {/* Glassmorphism info panel */}
        <motion.div
          className="absolute bottom-6 left-6 right-6 glass-card rounded-sm p-4 md:p-6"
          style={{ transform: "translateZ(40px)" }}
          animate={{ opacity: isHovered ? 1 : 0.7, y: isHovered ? 0 : 4 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-primary font-medium mb-1">
                Interactive 3D View
              </p>
              <p className="text-xs text-muted-foreground">
                Move your cursor to explore the space
              </p>
            </div>
            <div className="w-10 h-10 rounded-full border border-primary/30 flex items-center justify-center">
              <motion.div
                animate={{ rotate: isHovered ? 360 : 0 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                className="text-primary text-sm"
              >
                ◇
              </motion.div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Reflection/glare overlay */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at ${isHovered ? "var(--mx, 50%)" : "50%"} ${isHovered ? "var(--my, 50%)" : "50%"}, rgba(255,255,255,0.05) 0%, transparent 60%)`,
        }}
      />
    </motion.div>
  );
}
