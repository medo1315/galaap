import { useState } from "react";
import { Link } from "wouter";
import { useListDesigns } from "@workspace/api-client-react";
import { DesignCard } from "@/components/ui/DesignCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { TiltCard } from "@/components/ui/TiltCard";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/Animations";
import { motion, AnimatePresence } from "framer-motion";

const STYLE_KEYS = ["all", "modern", "classic", "neo_classical", "minimal", "luxury"] as const;
const ROOM_KEYS = ["all", "bedroom", "reception", "kitchen", "bathroom", "living_room", "home_office"] as const;

export default function Gallery() {
  const { t } = useLanguage();
  const g = t.gallery;

  const [styleFilter, setStyleFilter] = useState("all");
  const [roomFilter, setRoomFilter] = useState("all");
  const [page, setPage] = useState(1);

  const queryParams: Record<string, string | number> = { page, per_page: 12 };
  if (styleFilter !== "all") queryParams.style = styleFilter;
  if (roomFilter !== "all") queryParams.room_type = roomFilter;

  const { data: designList, isLoading } = useListDesigns(queryParams);

  return (
    <div className="min-h-screen bg-background dark:bg-background pt-24 pb-32">
      <div className="container mx-auto px-4 md:px-8">
        <ScrollReveal>
          <div className="max-w-3xl space-y-4 mb-16">
            <h1 className="font-serif text-5xl md:text-6xl font-medium text-foreground">{g.heading}</h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">{g.description}</p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 pb-8 border-b border-section-divider dark:border-border">
            {/* Style filters */}
            <div className="flex flex-wrap gap-2">
              {STYLE_KEYS.map((s) => (
                <motion.button
                  key={s}
                  onClick={() => { setStyleFilter(s); setPage(1); }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`px-4 py-2 text-xs font-medium uppercase tracking-widest rounded-sm transition-all duration-300 ${
                    styleFilter === s
                      ? "bg-secondary dark:bg-primary text-secondary-foreground dark:text-primary-foreground shadow-md"
                      : "bg-muted dark:bg-muted text-muted-foreground hover:bg-secondary/10 dark:hover:bg-primary/10 hover:text-foreground"
                  }`}
                >
                  {g.styles[s]}
                </motion.button>
              ))}
            </div>

            {/* Room filters */}
            <div className="flex flex-wrap gap-2">
              {ROOM_KEYS.map((r) => (
                <motion.button
                  key={r}
                  onClick={() => { setRoomFilter(r); setPage(1); }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`px-4 py-2 text-xs font-medium uppercase tracking-widest rounded-sm transition-all duration-300 ${
                    roomFilter === r
                      ? "bg-primary text-primary-foreground shadow-md glow-primary"
                      : "bg-transparent border border-border text-muted-foreground hover:border-primary hover:text-primary"
                  }`}
                >
                  {g.rooms[r]}
                </motion.button>
              ))}
            </div>
          </div>
        </ScrollReveal>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${styleFilter}-${roomFilter}-${page}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="space-y-4">
                    <Skeleton className="aspect-[4/5] w-full rounded-sm" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))
              ) : designList?.data?.length ? (
                designList.data.map((design) => (
                  <StaggerItem key={design.id}>
                    <TiltCard tiltAmount={6}>
                      <DesignCard design={design} />
                    </TiltCard>
                  </StaggerItem>
                ))
              ) : (
                <div className="col-span-full py-24 text-center border border-dashed border-border rounded-sm">
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.4 }}
                  >
                    <h3 className="font-serif text-2xl mb-2 text-foreground">{g.noResults}</h3>
                    <p className="text-muted-foreground">{g.noResultsHint}</p>
                    <Button
                      variant="outline"
                      className="mt-6 uppercase tracking-widest text-xs rounded-sm hover:shadow-md transition-shadow"
                      onClick={() => { setStyleFilter("all"); setRoomFilter("all"); }}
                    >
                      {g.clearFilters}
                    </Button>
                  </motion.div>
                </div>
              )}
            </StaggerContainer>
          </motion.div>
        </AnimatePresence>

        {designList && designList.total > designList.perPage && (
          <motion.div
            className="mt-16 flex justify-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Button
              variant="outline"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-sm uppercase tracking-widest text-xs hover:shadow-md transition-all"
            >
              {g.previous}
            </Button>
            <span className="flex items-center px-4 font-medium text-sm">
              {page} {g.showing} {Math.ceil(designList.total / designList.perPage)}
            </span>
            <Button
              variant="outline"
              disabled={page >= Math.ceil(designList.total / designList.perPage)}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-sm uppercase tracking-widest text-xs hover:shadow-md transition-all"
            >
              {g.next}
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
