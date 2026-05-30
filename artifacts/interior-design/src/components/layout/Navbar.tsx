import { Link, useLocation } from "wouter";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useGetWishlist } from "@workspace/api-client-react";

export function Navbar() {
  const [location] = useLocation();
  const { data: wishlist } = useGetWishlist();

  const links = [
    { href: "/gallery", label: "Gallery" },
    { href: "/blog", label: "Journal" },
    { href: "/compare", label: "Compare" },
    { href: "/admin", label: "Admin" },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-serif text-2xl font-medium tracking-tight text-foreground">
            Maison Élite
          </span>
        </Link>
        
        <div className="hidden md:flex items-center gap-8">
          <div className="flex items-center gap-6">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary",
                  location === link.href ? "text-primary" : "text-muted-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <Link href="/wishlist" className="relative text-muted-foreground hover:text-primary transition-colors">
              <Heart className="w-5 h-5" />
              {wishlist && wishlist.designIds.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground font-medium">
                  {wishlist.designIds.length}
                </span>
              )}
            </Link>
            <Button asChild className="rounded-sm px-6 font-medium tracking-wide">
              <Link href="/consultation">Book Consultation</Link>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
