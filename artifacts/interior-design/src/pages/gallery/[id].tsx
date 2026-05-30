import { useRoute, Link } from "wouter";
import { useGetDesign, getGetDesignQueryKey, useListComponents, useListDesigns, useGetWishlist, useAddToWishlist, useRemoveFromWishlist, getGetWishlistQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Heart, ChevronLeft, ArrowLeft, MoveRight } from "lucide-react";
import { DesignCard } from "@/components/ui/DesignCard";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

export default function DesignDetail() {
  const [, params] = useRoute("/gallery/:id");
  const designId = params?.id ? parseInt(params.id) : 0;
  
  const queryClient = useQueryClient();
  const { data: design, isLoading } = useGetDesign(designId, { query: { enabled: !!designId, queryKey: getGetDesignQueryKey(designId) } });
  
  // Use category_id=1 to mock related components for this design
  const { data: components } = useListComponents({ category_id: design?.categoryId || 1 });
  
  const { data: relatedDesigns } = useListDesigns({ style: design?.style, per_page: 3 });

  const { data: wishlist } = useGetWishlist();
  const isWishlisted = wishlist?.designIds.includes(designId);

  const addToWishlist = useAddToWishlist({
    mutation: { onSuccess: (data) => queryClient.setQueryData(getGetWishlistQueryKey(), data) }
  });
  
  const removeFromWishlist = useRemoveFromWishlist({
    mutation: { onSuccess: (data) => queryClient.setQueryData(getGetWishlistQueryKey(), data) }
  });

  const [mainImage, setMainImage] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pt-24 pb-32">
        <div className="container mx-auto px-4 md:px-8">
          <Skeleton className="h-10 w-32 mb-8 rounded-sm" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-8 space-y-4">
              <Skeleton className="w-full aspect-[4/3] rounded-sm" />
              <div className="flex gap-4">
                <Skeleton className="w-24 aspect-square rounded-sm" />
                <Skeleton className="w-24 aspect-square rounded-sm" />
              </div>
            </div>
            <div className="lg:col-span-4 space-y-6">
              <Skeleton className="h-12 w-full rounded-sm" />
              <Skeleton className="h-6 w-3/4 rounded-sm" />
              <Skeleton className="h-48 w-full rounded-sm mt-8" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!design) return <div className="p-24 text-center">Design not found</div>;

  const currentImage = mainImage || design.coverImage;
  const allImages = [design.coverImage, ...(design.images || [])].filter(Boolean);

  return (
    <div className="min-h-screen bg-background pt-20 pb-32">
      <div className="container mx-auto px-4 md:px-8">
        <div className="py-6 border-b border-border mb-12 flex justify-between items-center">
          <Link href="/gallery" className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm font-medium tracking-widest uppercase transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Gallery
          </Link>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => isWishlisted ? removeFromWishlist.mutate({ designId }) : addToWishlist.mutate({ data: { designId } })}
            className="font-medium tracking-widest uppercase text-xs"
          >
            <Heart className={cn("w-4 h-4 mr-2", isWishlisted ? "fill-primary text-primary" : "text-foreground")} />
            {isWishlisted ? "Saved to Wishlist" : "Add to Wishlist"}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-24">
          <div className="lg:col-span-8 space-y-6">
            <div className="relative aspect-[4/3] bg-muted overflow-hidden rounded-sm group">
              <img 
                src={currentImage} 
                alt={design.title} 
                className="w-full h-full object-cover"
              />
            </div>
            
            {allImages.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                {allImages.map((img, i) => (
                  <button 
                    key={i} 
                    onClick={() => setMainImage(img)}
                    className={cn(
                      "flex-shrink-0 w-24 h-24 sm:w-32 sm:h-32 rounded-sm overflow-hidden border-2 transition-all",
                      currentImage === img ? "border-primary" : "border-transparent hover:border-primary/50"
                    )}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="pt-12 max-w-3xl prose prose-neutral dark:prose-invert">
              <h2 className="font-serif text-3xl mb-6">About this Space</h2>
              <p className="text-lg leading-relaxed text-muted-foreground">{design.description}</p>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="sticky top-32 space-y-12">
              <div>
                <h1 className="font-serif text-4xl lg:text-5xl font-medium text-foreground mb-4 leading-tight">{design.title}</h1>
                <div className="flex flex-wrap gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                  <span>{design.style.replace('_', ' ')}</span>
                  <span>•</span>
                  <span>{design.roomType.replace('_', ' ')}</span>
                </div>
              </div>

              <div className="bg-secondary p-8 rounded-sm text-secondary-foreground space-y-6">
                <h3 className="font-serif text-2xl text-primary mb-6">Specifications</h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between pb-4 border-b border-white/10">
                    <span className="text-secondary-foreground/60 uppercase tracking-widest text-xs">Area</span>
                    <span className="font-medium">{design.areaSqm} m²</span>
                  </div>
                  <div className="flex justify-between pb-4 border-b border-white/10">
                    <span className="text-secondary-foreground/60 uppercase tracking-widest text-xs">Scale</span>
                    <span className="font-medium capitalize">{design.size}</span>
                  </div>
                  {design.approximateCost && (
                    <div className="flex justify-between pb-4 border-b border-white/10">
                      <span className="text-secondary-foreground/60 uppercase tracking-widest text-xs">Approx. Cost</span>
                      <span className="font-medium">{design.currency || 'USD'} {design.approximateCost.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                {design.colorPalette && design.colorPalette.length > 0 && (
                  <div className="pt-4">
                    <span className="block text-secondary-foreground/60 uppercase tracking-widest text-xs mb-3">Palette</span>
                    <div className="flex gap-3">
                      {design.colorPalette.map((color, i) => (
                        <div 
                          key={i} 
                          className="w-8 h-8 rounded-sm shadow-sm ring-1 ring-white/20" 
                          style={{ backgroundColor: color }} 
                          title={color}
                        />
                      ))}
                    </div>
                  </div>
                )}
                
                {design.materials && design.materials.length > 0 && (
                  <div className="pt-4">
                    <span className="block text-secondary-foreground/60 uppercase tracking-widest text-xs mb-3">Key Materials</span>
                    <div className="flex flex-wrap gap-2">
                      {design.materials.map((mat, i) => (
                        <span key={i} className="px-3 py-1 bg-white/5 border border-white/10 text-xs rounded-sm tracking-wide">
                          {mat}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <Button asChild className="w-full mt-8 rounded-sm h-12 uppercase tracking-widest font-medium text-xs">
                  <Link href={`/consultation?design=${design.id}`}>Inquire About Similar Design</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Components / Furniture */}
        {components && components.length > 0 && (
          <div className="mb-24 pt-16 border-t border-border">
            <h2 className="font-serif text-3xl mb-8">Curated Pieces</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {components.slice(0, 4).map((comp) => (
                <div key={comp.id} className="group">
                  <div className="aspect-square bg-muted rounded-sm mb-4 overflow-hidden">
                    {comp.images?.[0] ? (
                      <img src={comp.images[0]} alt={comp.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground/30 font-serif italic">Image Unavailable</div>
                    )}
                  </div>
                  <h4 className="font-medium text-sm group-hover:text-primary transition-colors">{comp.name}</h4>
                  <p className="text-muted-foreground text-xs mt-1">{comp.manufacturer || 'Custom'}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Related Designs */}
        {relatedDesigns && relatedDesigns.data && relatedDesigns.data.filter(d => d.id !== design.id).length > 0 && (
          <div className="pt-16 border-t border-border">
            <div className="flex justify-between items-end mb-8">
              <h2 className="font-serif text-3xl">Similar Aesthetics</h2>
              <Link href={`/gallery?style=${design.style}`} className="text-sm uppercase tracking-widest font-medium text-muted-foreground hover:text-primary transition-colors">
                View All
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {relatedDesigns.data.filter(d => d.id !== design.id).slice(0, 3).map((d) => (
                <DesignCard key={d.id} design={d} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
