import { useGetWishlist, useListDesigns } from "@workspace/api-client-react";
import { Link } from "wouter";
import { DesignCard } from "@/components/ui/DesignCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function Wishlist() {
  const { data: wishlist, isLoading: isLoadingWishlist } = useGetWishlist();
  
  // Since our API hooks don't currently support querying by multiple IDs easily,
  // and we don't want to over-fetch, we'll fetch all and filter client-side for this MVP.
  // In a real app, the API should support `ids: number[]`
  const { data: designsList, isLoading: isLoadingDesigns } = useListDesigns({ per_page: 100 });
  
  const isLoading = isLoadingWishlist || isLoadingDesigns;
  
  const savedDesigns = designsList?.data?.filter(d => wishlist?.designIds.includes(d.id)) || [];

  return (
    <div className="min-h-screen bg-background pt-24 pb-32">
      <div className="container mx-auto px-4 md:px-8">
        <div className="max-w-3xl space-y-4 mb-16 border-b border-border pb-8">
          <h1 className="font-serif text-4xl md:text-5xl font-medium text-foreground">Your Wishlist</h1>
          <p className="text-muted-foreground">
            {savedDesigns.length} {savedDesigns.length === 1 ? 'project' : 'projects'} saved for inspiration.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/5] w-full rounded-sm" />
            ))}
          </div>
        ) : savedDesigns.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mb-16">
              {savedDesigns.map(design => (
                <DesignCard key={design.id} design={design} />
              ))}
            </div>
            
            {savedDesigns.length >= 2 && (
              <div className="bg-secondary text-secondary-foreground p-12 rounded-sm text-center space-y-6">
                <h3 className="font-serif text-3xl">Compare Your Selections</h3>
                <p className="text-secondary-foreground/70 max-w-md mx-auto">
                  Evaluate the specifications, materials, and scale of your saved designs side-by-side.
                </p>
                <Button asChild className="rounded-sm px-8 uppercase tracking-widest text-xs h-12">
                  <Link href="/compare">Compare Designs</Link>
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-24 bg-muted/50 rounded-sm border border-dashed border-border">
            <h3 className="font-serif text-2xl mb-4 text-foreground">Your wishlist is empty</h3>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Save designs you love while browsing our portfolio to keep track of your aesthetic preferences.
            </p>
            <Button asChild className="rounded-sm px-8 uppercase tracking-widest text-xs h-12">
              <Link href="/gallery">Explore Portfolio</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
