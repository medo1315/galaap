import { useGetWishlist, useListDesigns } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

export default function Compare() {
  const { t, isRtl } = useLanguage();
  const c = t.compare;

  const { data: wishlist, isLoading: isLoadingWishlist } = useGetWishlist();
  const { data: designsList, isLoading: isLoadingDesigns } = useListDesigns({ per_page: 100 });

  const isLoading = isLoadingWishlist || isLoadingDesigns;
  const compareIds = wishlist?.designIds.slice(0, 2) || [];
  const designs = compareIds.map(id => designsList?.data?.find(d => d.id === id)).filter(Boolean) as any[];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pt-24 px-4 container mx-auto">
        <Skeleton className="h-12 w-64 mb-16 rounded-sm" />
        <div className="grid grid-cols-2 gap-8">
          <Skeleton className="h-[600px] rounded-sm" />
          <Skeleton className="h-[600px] rounded-sm" />
        </div>
      </div>
    );
  }

  if (designs.length < 2) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="text-center max-w-md">
          <h1 className="font-serif text-3xl mb-4">{c.notEnoughHeading}</h1>
          <p className="text-muted-foreground mb-8">
            {c.notEnoughBody} {designs.length} {c.notEnoughSelected}
          </p>
          <div className="flex gap-4 justify-center">
            <Button asChild variant="outline" className="rounded-sm uppercase tracking-widest text-xs">
              <Link href="/wishlist">{c.viewWishlist}</Link>
            </Button>
            <Button asChild className="rounded-sm uppercase tracking-widest text-xs">
              <Link href="/gallery">{c.browseGallery}</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const [d1, d2] = designs;

  const DesignColumn = ({ d }: { d: any }) => (
    <div className="bg-background p-6 lg:p-12 space-y-12">
      <div className="aspect-[4/3] relative rounded-sm overflow-hidden bg-muted">
        <img src={d.coverImage} alt={d.title} className="w-full h-full object-cover" />
      </div>

      <div className="space-y-2 text-center border-b border-border pb-8">
        <h2 className="font-serif text-3xl">{d.title}</h2>
        <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs">
          {d.style.replace('_', ' ')} • {d.roomType.replace('_', ' ')}
        </p>
      </div>

      <div className="space-y-6">
        <div className="flex justify-between py-2 border-b border-border/50 text-sm">
          <span className="text-muted-foreground uppercase tracking-widest text-xs">{c.scale}</span>
          <span className="font-medium capitalize">{d.size}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-border/50 text-sm">
          <span className="text-muted-foreground uppercase tracking-widest text-xs">{c.area}</span>
          <span className="font-medium">{d.areaSqm ? `${d.areaSqm} m²` : c.na}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-border/50 text-sm">
          <span className="text-muted-foreground uppercase tracking-widest text-xs">{c.estCost}</span>
          <span className="font-medium">{d.approximateCost ? `${d.currency || 'USD'} ${Number(d.approximateCost).toLocaleString()}` : c.uponRequest}</span>
        </div>
      </div>

      {d.colorPalette && d.colorPalette.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs uppercase tracking-widest text-muted-foreground text-center">{c.palette}</h4>
          <div className="flex justify-center gap-2">
            {d.colorPalette.map((col: string) => (
              <div key={col} className="w-8 h-8 rounded-full shadow-sm" style={{ backgroundColor: col }} />
            ))}
          </div>
        </div>
      )}

      <div className="pt-8 text-center">
        <Button asChild variant="outline" className="w-full rounded-sm h-12 uppercase tracking-widest text-xs">
          <Link href={`/gallery/${d.id}`}>{c.viewDetails}</Link>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background pt-20 pb-32">
      <div className="container mx-auto px-4 md:px-8">
        <div className="mb-12 flex justify-between items-center">
          <Link href="/wishlist" className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm font-medium tracking-widest uppercase transition-colors">
            <ArrowLeft className={cn("w-4 h-4", isRtl && "rotate-180")} />
            {c.backToWishlist}
          </Link>
          <h1 className="font-serif text-3xl">{c.heading}</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border">
          <DesignColumn d={d1} />
          <DesignColumn d={d2} />
        </div>
      </div>
    </div>
  );
}
