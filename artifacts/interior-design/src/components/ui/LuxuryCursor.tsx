import { useEffect, useRef, useState } from "react";
import { motion, useSpring } from "framer-motion";

export function LuxuryCursor() {
  const [visible, setVisible] = useState(false);
  const [clicking, setClicking] = useState(false);
  const cursorX = useSpring(0, { stiffness: 500, damping: 28 });
  const cursorY = useSpring(0, { stiffness: 500, damping: 28 });
  const trailX = useSpring(0, { stiffness: 200, damping: 20 });
  const trailY = useSpring(0, { stiffness: 200, damping: 20 });
  const isTouchDevice = useRef(false);

  useEffect(() => {
    // Don't show custom cursor on touch devices
    isTouchDevice.current = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice.current) return;

    function onMove(e: MouseEvent) {
      setVisible(true);
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      trailX.set(e.clientX);
      trailY.set(e.clientY);
    }

    function onDown() { setClicking(true); }
    function onUp() { setClicking(false); }
    function onLeave() { setVisible(false); }
    function onEnter() { setVisible(true); }

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("mouseup", onUp);
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.addEventListener("mouseenter", onEnter);

    // Hide default cursor
    document.body.style.cursor = "none";

    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("mouseup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.removeEventListener("mouseenter", onEnter);
      document.body.style.cursor = "";
    };
  }, [cursorX, cursorY, trailX, trailY]);

  if (isTouchDevice.current) return null;

  return (
    <>
      {/* Main dot */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[99999] mix-blend-difference"
        style={{
          x: cursorX,
          y: cursorY,
          translateX: "-50%",
          translateY: "-50%",
          opacity: visible ? 1 : 0,
        }}
      >
        <motion.div
          className="rounded-full bg-white"
          animate={{
            width: clicking ? 6 : 8,
            height: clicking ? 6 : 8,
          }}
          transition={{ duration: 0.15 }}
        />
      </motion.div>

      {/* Trailing ring */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[99998]"
        style={{
          x: trailX,
          y: trailY,
          translateX: "-50%",
          translateY: "-50%",
          opacity: visible ? 1 : 0,
        }}
      >
        <motion.div
          className="rounded-full border border-primary/50"
          animate={{
            width: clicking ? 28 : 36,
            height: clicking ? 28 : 36,
            borderColor: clicking ? "hsl(40 46% 61% / 0.8)" : "hsl(40 46% 61% / 0.4)",
          }}
          transition={{ duration: 0.2 }}
        />
      </motion.div>
    </>
  );
}
