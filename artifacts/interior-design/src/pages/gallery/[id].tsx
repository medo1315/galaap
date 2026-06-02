import { useRoute, Link } from "wouter";
import {
  useGetDesign, getGetDesignQueryKey,
  useListComponents, useListDesigns,
  useGetWishlist, useAddToWishlist, useRemoveFromWishlist, getGetWishlistQueryKey,
} from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Heart, ArrowLeft } from "lucide-react";
import { DesignCard } from "@/components/ui/DesignCard";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion } from "framer-motion";
import { Room3DViewer } from "@/components/ui/Room3DViewer";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/Animations";
import { TiltCard } from "@/components/ui/TiltCard";

export default function DesignDetail() {
  const [, params] = useRoute("/gallery/:id");
  const designId = params?.id ? parseInt(params.id) : 0;
  const { t, isRtl } = useLanguage();
  const d = t.design;

  const queryClient = useQueryClient();
  const { data: design, isLoading } = useGetDesign(designId, { query: { enabled: !!designId, queryKey: getGetDesignQueryKey(designId) } });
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

  if (!design) return <div className="p-24 text-center">{d.notFound}</div>;

  const currentImage = mainImage || design.coverImage;
  const allImages = [design.coverImage, ...(design.images || [])].filter(Boolean);

  return (
    <div className="min-h-screen bg-background pt-20 pb-32">
      <div className="container mx-auto px-4 md:px-8">
        <motion.div
          className="py-6 border-b border-border mb-12 flex justify-between items-center"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Link
            href="/gallery"
            className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm font-medium tracking-widest uppercase transition-colors group"
          >
            <ArrowLeft className={cn("w-4 h-4 group-hover:-translate-x-1 transition-transform", isRtl && "rotate-180")} />
            {d.backToGallery}
          </Link>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => isWishlisted ? removeFromWishlist.mutate({ designId }) : addToWishlist.mutate({ data: { designId } })}
              className="font-medium tracking-widest uppercase text-xs"
            >
              <Heart className={cn("w-4 h-4 mr-2 transition-all duration-300", isWishlisted ? "fill-primary text-primary scale-110" : "text-foreground")} />
              {isWishlisted ? d.savedToWishlist : d.addToWishlist}
            </Button>
          </motion.div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-24">
          <div className="lg:col-span-8 space-y-6">
            {/* 3D Interactive Room Viewer */}
            <Room3DViewer image={currentImage} className="aspect-[4/3]" depth={12} />

            {allImages.length > 1 && (
              <motion.div
                className="flex gap-4 overflow-x-auto pb-4 no-scrollbar"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                {allImages.map((img, i) => (
                  <motion.button
                    key={i}
                    onClick={() => setMainImage(img)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={cn(
                      "flex-shrink-0 w-24 h-24 sm:w-32 sm:h-32 rounded-sm overflow-hidden border-2 transition-all duration-300",
                      currentImage === img ? "border-primary shadow-md shadow-primary/20" : "border-transparent hover:border-primary/50"
                    )}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </motion.button>
                ))}
              </motion.div>
            )}

            <ScrollReveal>
              <div className="pt-12 max-w-3xl prose prose-neutral dark:prose-invert">
                <h2 className="font-serif text-3xl mb-6">{d.aboutSpace}</h2>
                <p className="text-lg leading-relaxed text-muted-foreground">{design.description}</p>
              </div>
            </ScrollReveal>
          </div>

          <div className="lg:col-span-4">
            <motion.div
              className="sticky top-32 space-y-12"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div>
                <h1 className="font-serif text-4xl lg:text-5xl font-medium text-foreground mb-4 leading-tight">{design.title}</h1>
                <div className="flex flex-wrap gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                  <span>{design.style.replace('_', ' ')}</span>
                  <span>•</span>
                  <span>{design.roomType.replace('_', ' ')}</span>
                </div>
              </div>

              <div className="bg-secondary p-8 rounded-sm text-secondary-foreground space-y-6 relative overflow-hidden">
                {/* Subtle corner glow */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-[40px] -translate-y-1/2 translate-x-1/2" />

                <h3 className="font-serif text-2xl text-primary mb-6 relative">{d.specifications}</h3>

                <div className="space-y-4 relative">
                  <div className="flex justify-between pb-4 border-b border-white/10">
                    <span className="text-secondary-foreground/60 uppercase tracking-widest text-xs">{d.area}</span>
                    <span className="font-medium">{design.areaSqm} m²</span>
                  </div>
                  <div className="flex justify-between pb-4 border-b border-white/10">
                    <span className="text-secondary-foreground/60 uppercase tracking-widest text-xs">{d.scale}</span>
                    <span className="font-medium capitalize">{design.size}</span>
                  </div>
                  {design.approximateCost && (
                    <div className="flex justify-between pb-4 border-b border-white/10">
                      <span className="text-secondary-foreground/60 uppercase tracking-widest text-xs">{d.approxCost}</span>
                      <span className="font-medium">{design.currency || 'USD'} {Number(design.approximateCost).toLocaleString()}</span>
                    </div>
                  )}
                </div>

                {design.colorPalette && design.colorPalette.length > 0 && (
                  <div className="pt-4">
                    <span className="block text-secondary-foreground/60 uppercase tracking-widest text-xs mb-3">{d.palette}</span>
                    <div className="flex gap-3">
                      {design.colorPalette.map((color, i) => (
                        <motion.div
                          key={i}
                          className="w-8 h-8 rounded-sm shadow-sm ring-1 ring-white/20"
                          style={{ backgroundColor: color }}
                          title={color}
                          whileHover={{ scale: 1.3, y: -4 }}
                          transition={{ duration: 0.2 }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {design.materials && design.materials.length > 0 && (
                  <div className="pt-4">
                    <span className="block text-secondary-foreground/60 uppercase tracking-widest text-xs mb-3">{d.keyMaterials}</span>
                    <div className="flex flex-wrap gap-2">
                      {design.materials.map((mat, i) => (
                        <motion.span
                          key={i}
                          className="px-3 py-1 bg-white/5 border border-white/10 text-xs rounded-sm tracking-wide hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-default"
                          whileHover={{ scale: 1.05 }}
                        >
                          {mat}
                        </motion.span>
                      ))}
                    </div>
                  </div>
                )}

                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button asChild className="w-full mt-8 rounded-sm h-12 uppercase tracking-widest font-medium text-xs shadow-lg shadow-primary/20">
                    <Link href={`/consultation?design=${design.id}`}>{d.inquire}</Link>
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>

        {components && components.length > 0 && (
          <ScrollReveal>
            <div className="mb-24 pt-16 border-t border-border">
              <h2 className="font-serif text-3xl mb-8">{d.curatedPieces}</h2>
              <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {components.slice(0, 4).map((comp) => (
                  <StaggerItem key={comp.id}>
                    <TiltCard tiltAmount={8} className="group">
                      <div className="aspect-square bg-muted rounded-sm mb-4 overflow-hidden">
                        {comp.images?.[0] ? (
                          <img src={comp.images[0]} alt={comp.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground/30 font-serif italic">{d.imageUnavailable}</div>
                        )}
                      </div>
                      <h4 className="font-medium text-sm group-hover:text-primary transition-colors">{comp.name}</h4>
                      <p className="text-muted-foreground text-xs mt-1">{comp.manufacturer || d.custom}</p>
                    </TiltCard>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </div>
          </ScrollReveal>
        )}

        {relatedDesigns && relatedDesigns.data && relatedDesigns.data.filter(dd => dd.id !== design.id).length > 0 && (
          <ScrollReveal>
            <div className="pt-16 border-t border-border">
              <div className="flex justify-between items-end mb-8">
                <h2 className="font-serif text-3xl">{d.similarAesthetics}</h2>
                <Link href={`/gallery?style=${design.style}`} className="text-sm uppercase tracking-widest font-medium text-muted-foreground hover:text-primary transition-colors">
                  {d.viewAll}
                </Link>
              </div>
              <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {relatedDesigns.data.filter(dd => dd.id !== design.id).slice(0, 3).map((dd) => (
                  <StaggerItem key={dd.id}>
                    <TiltCard tiltAmount={6}>
                      <DesignCard design={dd} />
                    </TiltCard>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </div>
          </ScrollReveal>
        )}
      </div>
    </div>
  );
}
