import { useState } from "react";
import { Link } from "wouter";
import { useListDesigns } from "@workspace/api-client-react";
import { DesignCard } from "@/components/ui/DesignCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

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
    <div className="min-h-screen bg-background pt-24 pb-32">
      <div className="container mx-auto px-4 md:px-8">
        <div className="max-w-3xl space-y-4 mb-16">
          <h1 className="font-serif text-5xl md:text-6xl font-medium text-foreground">{g.heading}</h1>
          <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">{g.description}</p>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          {/* Style filters */}
          <div className="flex flex-wrap gap-2">
            {STYLE_KEYS.map((s) => (
              <button
                key={s}
                onClick={() => { setStyleFilter(s); setPage(1); }}
                className={`px-4 py-2 text-xs font-medium uppercase tracking-widest rounded-sm transition-colors ${
                  styleFilter === s
                    ? "bg-secondary text-secondary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-secondary/10 hover:text-foreground"
                }`}
              >
                {g.styles[s]}
              </button>
            ))}
          </div>

          {/* Room filters */}
          <div className="flex flex-wrap gap-2">
            {ROOM_KEYS.map((r) => (
              <button
                key={r}
                onClick={() => { setRoomFilter(r); setPage(1); }}
                className={`px-4 py-2 text-xs font-medium uppercase tracking-widest rounded-sm transition-colors ${
                  roomFilter === r
                    ? "bg-primary text-primary-foreground"
                    : "bg-transparent border border-border text-muted-foreground hover:border-primary hover:text-primary"
                }`}
              >
                {g.rooms[r]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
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
              <DesignCard key={design.id} design={design} />
            ))
          ) : (
            <div className="col-span-full py-24 text-center border border-dashed border-border rounded-sm">
              <h3 className="font-serif text-2xl mb-2 text-foreground">{g.noResults}</h3>
              <p className="text-muted-foreground">{g.noResultsHint}</p>
              <Button
                variant="outline"
                className="mt-6 uppercase tracking-widest text-xs rounded-sm"
                onClick={() => { setStyleFilter("all"); setRoomFilter("all"); }}
              >
                {g.clearFilters}
              </Button>
            </div>
          )}
        </div>

        {designList && designList.total > designList.perPage && (
          <div className="mt-16 flex justify-center gap-2">
            <Button
              variant="outline"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-sm uppercase tracking-widest text-xs"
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
              className="rounded-sm uppercase tracking-widest text-xs"
            >
              {g.next}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
