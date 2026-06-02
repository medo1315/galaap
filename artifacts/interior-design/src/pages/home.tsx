import { useListFeaturedDesigns, useListTestimonials } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ChevronRight, ChevronLeft, Award, Users, Home as HomeIcon, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DesignCard } from "@/components/ui/DesignCard";
import { Skeleton } from "@/components/ui/skeleton";
import { TiltCard } from "@/components/ui/TiltCard";
import { ParticleField } from "@/components/ui/ParticleField";
import { StatsGrid } from "@/components/ui/AnimatedCounter";
import { BeforeAfterSlider } from "@/components/ui/BeforeAfterSlider";
import { ScrollReveal, StaggerContainer, StaggerItem, Magnetic } from "@/components/ui/Animations";
import { useState, useEffect, useRef } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Home() {
  const { t, isRtl } = useLanguage();
  const h = t.home;

  const { data: featuredDesigns, isLoading: isLoadingDesigns } = useListFeaturedDesigns();
  const { data: testimonials, isLoading: isLoadingTestimonials } = useListTestimonials();

  const [currentSlide, setCurrentSlide] = useState(0);
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % h.slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [h.slides.length]);

  const [emblaRef] = useEmblaCarousel({ loop: true, align: "center", direction: isRtl ? "rtl" : "ltr" });

  const stats = [
    { end: 350, suffix: "+", label: h.statsProjects || "Projects Completed", icon: <HomeIcon className="w-8 h-8" /> },
    { end: 15, suffix: "+", label: h.statsYears || "Years Experience", icon: <Award className="w-8 h-8" /> },
    { end: 98, suffix: "%", label: h.statsSatisfaction || "Client Satisfaction", icon: <Sparkles className="w-8 h-8" /> },
    { end: 50, suffix: "+", label: h.statsTeam || "Expert Designers", icon: <Users className="w-8 h-8" /> },
  ];

  return (
    <div className="flex flex-col w-full overflow-hidden">
      {/* Hero Section with Parallax & Particles */}
      <section ref={heroRef} className="relative h-[100vh] min-h-[700px] w-full overflow-hidden bg-secondary">
        <ParticleField className="z-20 opacity-60" particleCount={35} color="184, 163, 128" />

        {h.slides.map((slide, index) => (
          <motion.div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
            }`}
            style={{ y: heroY }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60 z-10" />
            <img
              src={`/images/hero-${index + 1}.png`}
              alt={slide.title}
              className="w-full h-full object-cover scale-105"
            />
          </motion.div>
        ))}

        <motion.div
          className="absolute inset-0 flex items-center justify-center z-20"
          style={{ opacity: heroOpacity }}
        >
          <div className="text-center text-white space-y-8 max-w-4xl px-4">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={currentSlide >= 0 ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-primary font-medium tracking-[0.3em] uppercase text-sm block"
            >
              {h.slides[currentSlide]?.subtitle}
            </motion.span>
            <motion.h1
              key={currentSlide}
              initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="font-serif text-5xl md:text-7xl lg:text-8xl font-medium leading-tight"
            >
              {h.slides[currentSlide]?.title}
            </motion.h1>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <Magnetic>
                <Button asChild size="lg" className="rounded-sm h-14 px-10 text-sm font-medium tracking-widest uppercase bg-primary/90 hover:bg-primary backdrop-blur-sm">
                  <Link href="/gallery">{h.viewAllProjects || "View Projects"}</Link>
                </Button>
              </Magnetic>
            </motion.div>
          </div>
        </motion.div>

        {/* Slide controls */}
        <div className={`absolute bottom-10 z-30 flex items-center gap-4 ${isRtl ? "left-8" : "right-8"}`}>
          <div className="flex gap-2 mr-4">
            {h.slides.map((_: unknown, i: number) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                className={`h-0.5 rounded-full transition-all duration-500 ${
                  i === currentSlide ? "w-8 bg-primary" : "w-4 bg-white/40 hover:bg-white/60"
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
          <button
            onClick={() => setCurrentSlide((prev) => (prev - 1 + h.slides.length) % h.slides.length)}
            className="w-11 h-11 rounded-full border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-secondary transition-all duration-300 backdrop-blur-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => setCurrentSlide((prev) => (prev + 1) % h.slides.length)}
            className="w-11 h-11 rounded-full border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-secondary transition-all duration-300 backdrop-blur-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 z-30"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        >
          <div className="w-6 h-10 rounded-full border-2 border-white/40 flex justify-center pt-2">
            <div className="w-1 h-2 rounded-full bg-white/80" />
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="section-alt section-divider py-20 md:py-28 px-4 md:px-8 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-secondary/5 to-transparent dark:from-primary/[0.03] dark:to-transparent" />
        <div className="container mx-auto max-w-5xl relative">
          <StatsGrid stats={stats} />
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="section-light section-divider-diamond py-24 md:py-32 px-4 md:px-8">
        <div className="container mx-auto max-w-4xl text-center space-y-8">
          <ScrollReveal>
            <h2 className="font-serif text-3xl md:text-5xl text-foreground font-medium leading-tight">
              {h.philosophyHeading}
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={0.2}>
            <p className="text-muted-foreground text-lg md:text-xl leading-relaxed max-w-2xl mx-auto">
              {h.philosophyBody}
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Style Categories Strip */}
      <section className="section-alt border-y border-section-divider dark:border-border overflow-hidden">
        <motion.div
          className="flex items-center whitespace-nowrap py-6 overflow-x-auto no-scrollbar"
          initial={{ x: -20, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          {h.styles.map((style: string, i: number) => (
            <div key={style} className="flex items-center">
              <Link
                href={`/gallery?style=${h.styleKeys[i]}`}
                className="text-2xl md:text-4xl font-serif px-8 md:px-16 text-muted-foreground hover:text-primary transition-all duration-300 uppercase tracking-widest font-medium hover:scale-105 inline-block"
              >
                {style}
              </Link>
              {i < h.styles.length - 1 && (
                <motion.span
                  className="text-primary text-xl"
                  animate={{ rotate: [0, 180, 360] }}
                  transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                >
                  ✦
                </motion.span>
              )}
            </div>
          ))}
        </motion.div>
      </section>

      {/* Before/After Transformation Section */}
      <section className="section-light section-divider py-24 md:py-32 px-4 md:px-8">
        <div className="container mx-auto max-w-5xl">
          <ScrollReveal>
            <div className="text-center mb-16 space-y-4">
              <span className="text-primary font-medium tracking-[0.2em] uppercase text-sm">
                {h.transformationLabel || "Transformations"}
              </span>
              <h2 className="font-serif text-4xl md:text-5xl text-foreground font-medium">
                {h.transformationHeading || "See the Difference"}
              </h2>
            </div>
          </ScrollReveal>

          <BeforeAfterSlider
            beforeImage="/images/gallery-1.png"
            afterImage="/images/gallery-2.png"
            beforeLabel={h.before || "Before"}
            afterLabel={h.after || "After"}
            className="aspect-[16/9] md:aspect-[21/9]"
          />
        </div>
      </section>

      {/* Featured Designs with 3D Tilt Cards */}
      <section className="section-alt section-divider-diamond py-24 md:py-32 px-4 md:px-8">
        <div className="container mx-auto">
          <div className="flex justify-between items-end mb-16">
            <ScrollReveal direction="left">
              <div className="space-y-4 max-w-lg">
                <span className="text-primary font-medium tracking-[0.2em] uppercase text-sm">{h.selectedWorks}</span>
                <h2 className="font-serif text-4xl md:text-5xl text-foreground font-medium">{h.featuredPortfolios}</h2>
              </div>
            </ScrollReveal>
            <ScrollReveal direction="right">
              <Link
                href="/gallery"
                className="hidden md:flex items-center gap-2 text-foreground font-medium hover:text-primary transition-colors group pb-2"
              >
                <span className="uppercase tracking-widest text-sm">{h.viewAllProjects}</span>
                <ArrowRight className={`w-4 h-4 transform group-hover:translate-x-2 transition-transform duration-300 ${isRtl ? "rotate-180" : ""}`} />
              </Link>
            </ScrollReveal>
          </div>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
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
                <StaggerItem key={design.id}>
                  <TiltCard tiltAmount={8} className="rounded-sm overflow-hidden">
                    <DesignCard design={design} />
                  </TiltCard>
                </StaggerItem>
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-muted-foreground">
                {h.noFeatured}
              </div>
            )}
          </StaggerContainer>

          <div className="mt-12 flex justify-center md:hidden">
            <Magnetic>
              <Button asChild variant="outline" className="rounded-sm font-medium tracking-wide uppercase text-xs h-12 px-8">
                <Link href="/gallery">{h.viewAllProjects}</Link>
              </Button>
            </Magnetic>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section-light section-divider-top py-24 md:py-32 px-4 relative overflow-hidden">
        {/* Decorative background for this section */}
        <div className="absolute inset-0 bg-gradient-to-br from-section-alt via-background to-section-alt dark:from-card dark:via-background dark:to-card opacity-50" />
        <div className="absolute inset-0 opacity-30">
          <ParticleField particleCount={20} color="120, 113, 108" speed={0.15} maxSize={2} />
        </div>

        <div className="container mx-auto max-w-6xl relative">
          <ScrollReveal>
            <div className="text-center mb-16 space-y-4">
              <span className="text-primary font-medium tracking-[0.2em] uppercase text-sm">{h.clientVoices}</span>
              <h2 className="font-serif text-4xl text-foreground font-medium">{h.wordsOfEsteem}</h2>
            </div>
          </ScrollReveal>

          {isLoadingTestimonials ? (
            <div className="flex justify-center"><Skeleton className="h-64 w-full max-w-2xl rounded-sm" /></div>
          ) : testimonials && testimonials.length > 0 ? (
            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex">
                {testimonials.map((testimonial) => (
                  <div key={testimonial.id} className="flex-[0_0_100%] min-w-0 md:flex-[0_0_60%] px-4 md:px-8">
                    <motion.div
                      whileHover={{ y: -5 }}
                      transition={{ duration: 0.3 }}
                      className="bg-card/80 dark:bg-card backdrop-blur-md p-10 md:p-14 rounded-sm shadow-sm border border-border/50 dark:border-border flex flex-col items-center text-center h-full"
                    >
                      <div className="flex gap-1 mb-8">
                        {Array.from({ length: testimonial.rating }).map((_, i) => (
                          <motion.span
                            key={i}
                            initial={{ opacity: 0, scale: 0 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            className="text-primary text-xl"
                          >
                            ★
                          </motion.span>
                        ))}
                      </div>
                      <p className="font-serif text-xl md:text-2xl text-foreground leading-relaxed italic mb-8 flex-1">
                        "{testimonial.quote}"
                      </p>
                      <div className="mt-auto">
                        <p className="font-medium uppercase tracking-widest text-sm text-foreground">{testimonial.clientName}</p>
                        {testimonial.city && <p className="text-xs text-muted-foreground mt-1 tracking-wide uppercase">{testimonial.city}</p>}
                      </div>
                    </motion.div>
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
      <section className="py-32 md:py-40 px-4 relative overflow-hidden bg-secondary dark:bg-card text-secondary-foreground dark:text-foreground text-center flex flex-col items-center justify-center">
        <ParticleField particleCount={40} color="184, 163, 128" speed={0.2} className="z-0 opacity-40" />
        <div className="absolute inset-0 bg-[url('/images/hero-1.png')] opacity-[0.05] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/90 to-secondary/70 dark:from-card dark:via-card/90 dark:to-card/70" />

        {/* Top decorative border */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        <motion.div
          className="relative z-10 space-y-8 max-w-3xl"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2 className="font-serif text-4xl md:text-6xl font-medium leading-tight">
            {h.ctaHeading}
          </h2>
          <p className="text-secondary-foreground/70 dark:text-muted-foreground text-lg max-w-xl mx-auto">
            {h.ctaBody}
          </p>
          <Magnetic>
            <Button asChild size="lg" className="rounded-sm mt-8 h-14 px-10 text-sm font-medium tracking-widest uppercase shadow-lg shadow-primary/20">
              <Link href="/consultation">{h.ctaButton}</Link>
            </Button>
          </Magnetic>
        </motion.div>
      </section>
    </div>
  );
}
