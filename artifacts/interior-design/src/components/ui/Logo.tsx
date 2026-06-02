interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "full" | "icon";
}

export function Logo({ className = "", size = "md", variant = "full" }: LogoProps) {
  const heights = { sm: 28, md: 40, lg: 56, xl: 80 };
  const h = heights[size];

  return (
    <img
      src="/images/logo.png"
      alt="Next 3D - Modern • Classic • 3D Design"
      height={h}
      className={`object-contain ${className}`}
      style={{ height: `${h}px`, width: "auto" }}
      draggable={false}
    />
  );
}
