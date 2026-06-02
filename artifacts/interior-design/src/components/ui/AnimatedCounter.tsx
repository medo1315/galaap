import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

interface CounterProps {
  end: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  label: string;
  icon?: React.ReactNode;
}

export function AnimatedCounter({ end, duration = 2.5, suffix = "", prefix = "", label, icon }: CounterProps) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!isInView || hasAnimated.current) return;
    hasAnimated.current = true;

    const startTime = performance.now();
    const durationMs = duration * 1000;

    function tick(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * end));

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  }, [isInView, end, duration]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="flex flex-col items-center text-center group"
    >
      {icon && (
        <div className="mb-4 text-primary/80 group-hover:text-primary transition-colors duration-300">
          {icon}
        </div>
      )}
      <div className="font-serif text-5xl md:text-6xl lg:text-7xl font-medium text-foreground tabular-nums">
        {prefix}{count.toLocaleString()}{suffix}
      </div>
      <p className="mt-3 text-sm uppercase tracking-[0.25em] text-muted-foreground font-medium">{label}</p>
    </motion.div>
  );
}

interface StatsData {
  end: number;
  suffix?: string;
  prefix?: string;
  label: string;
  icon?: React.ReactNode;
}

interface StatsGridProps {
  stats: StatsData[];
  className?: string;
}

export function StatsGrid({ stats, className = "" }: StatsGridProps) {
  return (
    <div className={`grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 ${className}`}>
      {stats.map((stat, i) => (
        <AnimatedCounter key={i} {...stat} />
      ))}
    </div>
  );
}
