import { Link, useLocation } from "wouter";
import { Heart, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useGetWishlist } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Navbar() {
  const [location] = useLocation();
  const { data: wishlist } = useGetWishlist();
  const { t, lang, setLang, isRtl } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "/gallery", label: t.nav.gallery },
    { href: "/blog", label: t.nav.journal },
    { href: "/compare", label: t.nav.compare },
    { href: "/admin", label: t.nav.admin },
  ];

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "sticky top-0 z-50 w-full border-b transition-all duration-300",
          scrolled
            ? "border-border/60 bg-background/70 backdrop-blur-xl shadow-sm"
            : "border-border/40 bg-background/80 backdrop-blur-md"
        )}
      >
        <div className="container mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <motion.span
              className="font-serif text-2xl font-medium tracking-tight text-foreground group-hover:text-primary transition-colors duration-300"
              whileHover={{ scale: 1.02 }}
            >
              Maison Élite
            </motion.span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <div className={cn("flex items-center gap-6", isRtl && "flex-row-reverse")}>
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative text-sm font-medium transition-colors hover:text-primary py-1",
                    location === link.href ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {link.label}
                  {location === link.href && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-primary rounded-full"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}
                </Link>
              ))}
            </div>

            <div className={cn("flex items-center gap-3", isRtl && "flex-row-reverse")}>
              <ThemeToggle />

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
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground font-medium"
                  >
                    {wishlist.designIds.length}
                  </motion.span>
                )}
              </Link>

              <Button asChild className="rounded-sm px-6 font-medium tracking-wide group">
                <Link href="/consultation">
                  <span className="group-hover:tracking-wider transition-all duration-300">{t.nav.bookConsultation}</span>
                </Link>
              </Button>
            </div>
          </div>

          {/* Mobile */}
          <div className={cn("flex md:hidden items-center gap-3", isRtl && "flex-row-reverse")}>
            <ThemeToggle />
            <Link href="/wishlist" className="relative text-muted-foreground hover:text-primary transition-colors">
              <Heart className="w-5 h-5" />
              {wishlist && wishlist.designIds.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground font-medium">
                  {wishlist.designIds.length}
                </span>
              )}
            </Link>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="w-9 h-9 flex items-center justify-center text-foreground"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-20 inset-x-0 z-40 bg-background/95 backdrop-blur-xl border-b border-border overflow-hidden md:hidden"
          >
            <div className="container mx-auto px-4 py-6 flex flex-col gap-4">
              {links.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "block text-lg font-medium py-2 transition-colors",
                      location === link.href ? "text-primary" : "text-foreground"
                    )}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <div className="flex items-center gap-3 pt-4 border-t border-border">
                <button
                  onClick={() => setLang(lang === "en" ? "ar" : "en")}
                  className="text-xs font-semibold tracking-widest uppercase text-muted-foreground hover:text-primary transition-colors border border-border rounded-sm px-2.5 py-1"
                >
                  {lang === "en" ? "عربي" : "EN"}
                </button>
                <Button asChild size="sm" className="rounded-sm px-4 font-medium text-xs">
                  <Link href="/consultation" onClick={() => setMobileOpen(false)}>{t.nav.bookConsultation}</Link>
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
