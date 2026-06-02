import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion } from "framer-motion";
import { ScrollReveal } from "@/components/ui/Animations";

export function Footer() {
  const { t } = useLanguage();
  const f = t.footer;

  return (
    <footer className="bg-secondary dark:bg-card text-secondary-foreground dark:text-foreground py-16 md:py-24 relative overflow-hidden">
      {/* Top decorative border */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      {/* Subtle gradient orb */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="container mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-4 gap-12 relative">
        <ScrollReveal direction="up" className="space-y-4 md:col-span-2">
          <motion.h2
            className="font-serif text-2xl font-medium"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          >
            Maison Élite
          </motion.h2>
          <p className="text-secondary-foreground/70 max-w-sm leading-relaxed text-sm">
            {f.tagline}
          </p>
          {/* Decorative line */}
          <div className="w-16 h-0.5 bg-primary/40 mt-6" />
        </ScrollReveal>

        <ScrollReveal direction="up" delay={0.1} className="space-y-4">
          <h3 className="font-serif text-lg text-primary">{f.studio}</h3>
          <ul className="space-y-3 text-sm text-secondary-foreground/70">
            <li>
              <Link href="/gallery" className="hover:text-primary transition-colors duration-300 hover:translate-x-1 inline-block">
                {f.portfolio}
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-primary transition-colors duration-300 hover:translate-x-1 inline-block">
                {f.journal}
              </Link>
            </li>
            <li>
              <Link href="/consultation" className="hover:text-primary transition-colors duration-300 hover:translate-x-1 inline-block">
                {f.bookConsultation}
              </Link>
            </li>
          </ul>
        </ScrollReveal>

        <ScrollReveal direction="up" delay={0.2} className="space-y-4">
          <h3 className="font-serif text-lg text-primary">{f.contact}</h3>
          <ul className="space-y-3 text-sm text-secondary-foreground/70">
            <li>{f.location1}</li>
            <li>{f.location2}</li>
            <li className="hover:text-primary transition-colors cursor-pointer">hello@maisonelite.com</li>
            <li>+971 50 123 4567</li>
          </ul>
        </ScrollReveal>
      </div>

      <div className="container mx-auto px-4 md:px-8 mt-16 pt-8 border-t border-secondary-foreground/10 text-xs text-secondary-foreground/50 flex flex-col md:flex-row items-center justify-between relative">
        <p>© {new Date().getFullYear()} Maison Élite. {f.rights}</p>
        <div className="flex gap-6 mt-4 md:mt-0">
          {[f.instagram, f.pinterest, f.linkedin].map((social, i) => (
            <motion.span
              key={i}
              className="hover:text-primary cursor-pointer transition-colors"
              whileHover={{ y: -2, scale: 1.1 }}
              transition={{ duration: 0.2 }}
            >
              {social}
            </motion.span>
          ))}
        </div>
      </div>
    </footer>
  );
}
