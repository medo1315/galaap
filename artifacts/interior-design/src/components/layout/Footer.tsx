import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

export function Footer() {
  const { t } = useLanguage();
  const f = t.footer;

  return (
    <footer className="bg-secondary text-secondary-foreground py-16 md:py-24 border-t border-secondary-border">
      <div className="container mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="space-y-4 md:col-span-2">
          <h2 className="font-serif text-2xl font-medium">Maison Élite</h2>
          <p className="text-secondary-foreground/70 max-w-sm leading-relaxed text-sm">
            {f.tagline}
          </p>
        </div>

        <div className="space-y-4">
          <h3 className="font-serif text-lg text-primary">{f.studio}</h3>
          <ul className="space-y-3 text-sm text-secondary-foreground/70">
            <li><Link href="/gallery" className="hover:text-primary transition-colors">{f.portfolio}</Link></li>
            <li><Link href="/blog" className="hover:text-primary transition-colors">{f.journal}</Link></li>
            <li><Link href="/consultation" className="hover:text-primary transition-colors">{f.bookConsultation}</Link></li>
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="font-serif text-lg text-primary">{f.contact}</h3>
          <ul className="space-y-3 text-sm text-secondary-foreground/70">
            <li>{f.location1}</li>
            <li>{f.location2}</li>
            <li>hello@maisonelite.com</li>
            <li>+971 50 123 4567</li>
          </ul>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-8 mt-16 pt-8 border-t border-secondary-foreground/10 text-xs text-secondary-foreground/50 flex flex-col md:flex-row items-center justify-between">
        <p>© {new Date().getFullYear()} Maison Élite. {f.rights}</p>
        <div className="flex gap-4 mt-4 md:mt-0">
          <span className="hover:text-primary cursor-pointer transition-colors">{f.instagram}</span>
          <span className="hover:text-primary cursor-pointer transition-colors">{f.pinterest}</span>
          <span className="hover:text-primary cursor-pointer transition-colors">{f.linkedin}</span>
        </div>
      </div>
    </footer>
  );
}
