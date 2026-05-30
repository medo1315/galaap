import { useGetWishlist, useListDesigns } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Compare() {
  const { data: wishlist, isLoading: isLoadingWishlist } = useGetWishlist();
  const { data: designsList, isLoading: isLoadingDesigns } = useListDesigns({ per_page: 100 });
  
  const isLoading = isLoadingWishlist || isLoadingDesigns;
  
  // Take first 2 wishlist items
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
          <h1 className="font-serif text-3xl mb-4">Not Enough Designs</h1>
          <p className="text-muted-foreground mb-8">
            Please add at least two designs to your wishlist to compare them. You currently have {designs.length} selected.
          </p>
          <div className="flex gap-4 justify-center">
            <Button asChild variant="outline" className="rounded-sm uppercase tracking-widest text-xs">
              <Link href="/wishlist">View Wishlist</Link>
            </Button>
            <Button asChild className="rounded-sm uppercase tracking-widest text-xs">
              <Link href="/gallery">Browse Gallery</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const [d1, d2] = designs;

  return (
    <div className="min-h-screen bg-background pt-20 pb-32">
      <div className="container mx-auto px-4 md:px-8">
        <div className="mb-12 flex justify-between items-center">
          <Link href="/wishlist" className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm font-medium tracking-widest uppercase transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Wishlist
          </Link>
          <h1 className="font-serif text-3xl">Design Comparison</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border">
          {/* Item 1 */}
          <div className="bg-background p-6 lg:p-12 space-y-12">
            <div className="aspect-[4/3] relative rounded-sm overflow-hidden bg-muted">
              <img src={d1.coverImage} alt={d1.title} className="w-full h-full object-cover" />
            </div>
            
            <div className="space-y-2 text-center border-b border-border pb-8">
              <h2 className="font-serif text-3xl">{d1.title}</h2>
              <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs">
                {d1.style.replace('_', ' ')} • {d1.roomType.replace('_', ' ')}
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex justify-between py-2 border-b border-border/50 text-sm">
                <span className="text-muted-foreground uppercase tracking-widest text-xs">Scale</span>
                <span className="font-medium capitalize">{d1.size}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border/50 text-sm">
                <span className="text-muted-foreground uppercase tracking-widest text-xs">Area</span>
                <span className="font-medium">{d1.areaSqm ? `${d1.areaSqm} m²` : 'N/A'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border/50 text-sm">
                <span className="text-muted-foreground uppercase tracking-widest text-xs">Est. Cost</span>
                <span className="font-medium">{d1.approximateCost ? `${d1.currency || 'USD'} ${d1.approximateCost.toLocaleString()}` : 'Upon Request'}</span>
              </div>
            </div>

            {d1.colorPalette && d1.colorPalette.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs uppercase tracking-widest text-muted-foreground text-center">Palette</h4>
                <div className="flex justify-center gap-2">
                  {d1.colorPalette.map((c: string) => (
                    <div key={c} className="w-8 h-8 rounded-full shadow-sm" style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
            )}

            <div className="pt-8 text-center">
              <Button asChild variant="outline" className="w-full rounded-sm h-12 uppercase tracking-widest text-xs">
                <Link href={`/gallery/${d1.id}`}>View Full Details</Link>
              </Button>
            </div>
          </div>

          {/* Item 2 */}
          <div className="bg-background p-6 lg:p-12 space-y-12">
            <div className="aspect-[4/3] relative rounded-sm overflow-hidden bg-muted">
              <img src={d2.coverImage} alt={d2.title} className="w-full h-full object-cover" />
            </div>
            
            <div className="space-y-2 text-center border-b border-border pb-8">
              <h2 className="font-serif text-3xl">{d2.title}</h2>
              <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs">
                {d2.style.replace('_', ' ')} • {d2.roomType.replace('_', ' ')}
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex justify-between py-2 border-b border-border/50 text-sm">
                <span className="text-muted-foreground uppercase tracking-widest text-xs">Scale</span>
                <span className="font-medium capitalize">{d2.size}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border/50 text-sm">
                <span className="text-muted-foreground uppercase tracking-widest text-xs">Area</span>
                <span className="font-medium">{d2.areaSqm ? `${d2.areaSqm} m²` : 'N/A'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border/50 text-sm">
                <span className="text-muted-foreground uppercase tracking-widest text-xs">Est. Cost</span>
                <span className="font-medium">{d2.approximateCost ? `${d2.currency || 'USD'} ${d2.approximateCost.toLocaleString()}` : 'Upon Request'}</span>
              </div>
            </div>

            {d2.colorPalette && d2.colorPalette.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs uppercase tracking-widest text-muted-foreground text-center">Palette</h4>
                <div className="flex justify-center gap-2">
                  {d2.colorPalette.map((c: string) => (
                    <div key={c} className="w-8 h-8 rounded-full shadow-sm" style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
            )}

            <div className="pt-8 text-center">
              <Button asChild variant="outline" className="w-full rounded-sm h-12 uppercase tracking-widest text-xs">
                <Link href={`/gallery/${d2.id}`}>View Full Details</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
