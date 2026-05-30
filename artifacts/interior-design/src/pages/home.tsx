import { useListFeaturedDesigns, useListTestimonials } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, ChevronRight, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DesignCard } from "@/components/ui/DesignCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useEffect } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Home() {
  const { t, isRtl } = useLanguage();
  const h = t.home;

  const { data: featuredDesigns, isLoading: isLoadingDesigns } = useListFeaturedDesigns();
  const { data: testimonials, isLoading: isLoadingTestimonials } = useListTestimonials();

  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % h.slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [h.slides.length]);

  const [emblaRef] = useEmblaCarousel({ loop: true, align: "center", direction: isRtl ? "rtl" : "ltr" });

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative h-[90vh] min-h-[600px] w-full overflow-hidden bg-secondary">
        {h.slides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
            }`}
          >
            <div className="absolute inset-0 bg-black/30 z-10" />
            <img
              src={`/images/hero-${index + 1}.png`}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center z-20">
              <div className="text-center text-white space-y-6 max-w-3xl px-4">
                <motion.span
                  initial={{ opacity: 0, y: 20 }}
                  animate={index === currentSlide ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="text-primary font-medium tracking-[0.2em] uppercase text-sm block"
                >
                  {slide.subtitle}
                </motion.span>
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={index === currentSlide ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="font-serif text-5xl md:text-7xl lg:text-8xl font-medium leading-tight"
                >
                  {slide.title}
                </motion.h1>
              </div>
            </div>
          </div>
        ))}

        <div className={`absolute bottom-8 z-30 flex gap-4 ${isRtl ? "left-8" : "right-8"}`}>
          <button
            onClick={() => setCurrentSlide((prev) => (prev - 1 + h.slides.length) % h.slides.length)}
            className="w-12 h-12 rounded-full border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-secondary transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => setCurrentSlide((prev) => (prev + 1) % h.slides.length)}
            className="w-12 h-12 rounded-full border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-secondary transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="py-24 md:py-32 px-4 md:px-8 bg-background">
        <div className="container mx-auto max-w-4xl text-center space-y-8">
          <h2 className="font-serif text-3xl md:text-5xl text-foreground font-medium leading-tight">
            {h.philosophyHeading}
          </h2>
          <p className="text-muted-foreground text-lg md:text-xl leading-relaxed max-w-2xl mx-auto">
            {h.philosophyBody}
          </p>
        </div>
      </section>

      {/* Style Categories Strip */}
      <section className="border-y border-border overflow-hidden bg-background">
        <div className="flex items-center whitespace-nowrap py-6 overflow-x-auto no-scrollbar">
          {h.styles.map((style, i) => (
            <div key={style} className="flex items-center">
              <Link
                href={`/gallery?style=${h.styleKeys[i]}`}
                className="text-2xl md:text-4xl font-serif px-8 md:px-16 text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest font-medium"
              >
                {style}
              </Link>
              {i < h.styles.length - 1 && <span className="text-primary text-xl">✦</span>}
            </div>
          ))}
        </div>
      </section>

      {/* Featured Designs */}
      <section className="py-24 md:py-32 px-4 md:px-8 bg-background">
        <div className="container mx-auto">
          <div className="flex justify-between items-end mb-16">
            <div className="space-y-4 max-w-lg">
              <span className="text-primary font-medium tracking-[0.2em] uppercase text-sm">{h.selectedWorks}</span>
              <h2 className="font-serif text-4xl md:text-5xl text-foreground font-medium">{h.featuredPortfolios}</h2>
            </div>
            <Link
              href="/gallery"
              className="hidden md:flex items-center gap-2 text-foreground font-medium hover:text-primary transition-colors group pb-2"
            >
              <span className="uppercase tracking-widest text-sm">{h.viewAllProjects}</span>
              <ArrowRight className={`w-4 h-4 transform group-hover:translate-x-1 transition-transform ${isRtl ? "rotate-180" : ""}`} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
            {isLoadingDesigns ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="aspect-[4/5] w-full rounded-sm" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))
            ) : featuredDesigns?.length ? (
              featuredDesigns.map((design) => (
                <DesignCard key={design.id} design={design} />
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-muted-foreground">
                {h.noFeatured}
              </div>
            )}
          </div>

          <div className="mt-12 flex justify-center md:hidden">
            <Button asChild variant="outline" className="rounded-sm font-medium tracking-wide uppercase text-xs h-12 px-8">
              <Link href="/gallery">{h.viewAllProjects}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 md:py-32 px-4 bg-[#F2F0EB] dark:bg-secondary border-t border-border">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16 space-y-4">
            <span className="text-primary font-medium tracking-[0.2em] uppercase text-sm">{h.clientVoices}</span>
            <h2 className="font-serif text-4xl text-foreground font-medium">{h.wordsOfEsteem}</h2>
          </div>

          {isLoadingTestimonials ? (
            <div className="flex justify-center"><Skeleton className="h-64 w-full max-w-2xl rounded-sm" /></div>
          ) : testimonials && testimonials.length > 0 ? (
            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex">
                {testimonials.map((testimonial) => (
                  <div key={testimonial.id} className="flex-[0_0_100%] min-w-0 md:flex-[0_0_60%] px-4 md:px-8">
                    <div className="bg-background p-10 md:p-14 rounded-sm shadow-sm flex flex-col items-center text-center h-full">
                      <div className="flex gap-1 mb-8">
                        {Array.from({ length: testimonial.rating }).map((_, i) => (
                          <span key={i} className="text-primary text-xl">★</span>
                        ))}
                      </div>
                      <p className="font-serif text-xl md:text-2xl text-foreground leading-relaxed italic mb-8 flex-1">
                        "{testimonial.quote}"
                      </p>
                      <div className="mt-auto">
                        <p className="font-medium uppercase tracking-widest text-sm text-foreground">{testimonial.clientName}</p>
                        {testimonial.city && <p className="text-xs text-muted-foreground mt-1 tracking-wide uppercase">{testimonial.city}</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-12">{h.noTestimonials}</div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-4 relative overflow-hidden bg-secondary text-secondary-foreground text-center flex flex-col items-center justify-center">
        <div className="absolute inset-0 bg-[url('/images/hero-1.png')] opacity-10 bg-cover bg-center mix-blend-overlay" />
        <div className="relative z-10 space-y-8 max-w-3xl">
          <h2 className="font-serif text-4xl md:text-6xl font-medium leading-tight">
            {h.ctaHeading}
          </h2>
          <p className="text-secondary-foreground/70 text-lg max-w-xl mx-auto">
            {h.ctaBody}
          </p>
          <Button asChild size="lg" className="rounded-sm mt-8 h-14 px-10 text-sm font-medium tracking-widest uppercase">
            <Link href="/consultation">{h.ctaButton}</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
