import { Link, useLocation } from "wouter";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useGetWishlist } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function Navbar() {
  const [location] = useLocation();
  const { data: wishlist } = useGetWishlist();
  const { t, lang, setLang, isRtl } = useLanguage();

  const links = [
    { href: "/gallery", label: t.nav.gallery },
    { href: "/blog", label: t.nav.journal },
    { href: "/compare", label: t.nav.compare },
    { href: "/admin", label: t.nav.admin },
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
          <div className={cn("flex items-center gap-6", isRtl && "flex-row-reverse")}>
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

          <div className={cn("flex items-center gap-4", isRtl && "flex-row-reverse")}>
            {/* Language Switcher */}
            <button
              onClick={() => setLang(lang === "en" ? "ar" : "en")}
              className="text-xs font-semibold tracking-widest uppercase text-muted-foreground hover:text-primary transition-colors border border-border rounded-sm px-2.5 py-1 hover:border-primary"
              aria-label="Switch language"
            >
              {lang === "en" ? "عربي" : "EN"}
            </button>

            <Link
              href="/wishlist"
              className="relative text-muted-foreground hover:text-primary transition-colors"
            >
              <Heart className="w-5 h-5" />
              {wishlist && wishlist.designIds.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground font-medium">
                  {wishlist.designIds.length}
                </span>
              )}
            </Link>

            <Button asChild className="rounded-sm px-6 font-medium tracking-wide">
              <Link href="/consultation">{t.nav.bookConsultation}</Link>
            </Button>
          </div>
        </div>

        {/* Mobile: lang toggle + heart */}
        <div className={cn("flex md:hidden items-center gap-3", isRtl && "flex-row-reverse")}>
          <button
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
            className="text-xs font-semibold tracking-widest uppercase text-muted-foreground hover:text-primary transition-colors border border-border rounded-sm px-2 py-1"
          >
            {lang === "en" ? "عربي" : "EN"}
          </button>
          <Link href="/wishlist" className="relative text-muted-foreground hover:text-primary transition-colors">
            <Heart className="w-5 h-5" />
            {wishlist && wishlist.designIds.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground font-medium">
                {wishlist.designIds.length}
              </span>
            )}
          </Link>
          <Button asChild size="sm" className="rounded-sm px-4 font-medium text-xs">
            <Link href="/consultation">{t.nav.bookConsultation}</Link>
          </Button>
        </div>
      </div>
    </nav>
  );
}
