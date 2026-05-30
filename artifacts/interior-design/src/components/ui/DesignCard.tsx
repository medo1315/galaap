import { Link } from "wouter";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { Design } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { useAddToWishlist, useRemoveFromWishlist, useGetWishlist, getGetWishlistQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

interface DesignCardProps {
  design: Design;
}

export function DesignCard({ design }: DesignCardProps) {
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const { data: wishlist } = useGetWishlist();

  const isWishlisted = wishlist?.designIds.includes(design.id);

  const addToWishlist = useAddToWishlist({
    mutation: {
      onSuccess: (data) => {
        queryClient.setQueryData(getGetWishlistQueryKey(), data);
      }
    }
  });

  const removeFromWishlist = useRemoveFromWishlist({
    mutation: {
      onSuccess: (data) => {
        queryClient.setQueryData(getGetWishlistQueryKey(), data);
      }
    }
  });

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isWishlisted) {
      removeFromWishlist.mutate({ designId: design.id });
    } else {
      addToWishlist.mutate({ data: { designId: design.id } });
    }
  };

  const styleLabel = t.gallery.styles[design.style as keyof typeof t.gallery.styles] ?? design.style.replace("_", " ");
  const roomLabel = t.gallery.rooms[design.roomType as keyof typeof t.gallery.rooms] ?? design.roomType.replace("_", " ");

  return (
    <Link href={`/gallery/${design.id}`}>
      <motion.div
        className="group relative flex flex-col gap-4 cursor-pointer overflow-hidden rounded-sm"
        whileHover={{ y: -4 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-muted">
          <img
            src={design.coverImage}
            alt={design.title}
            className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 z-10 bg-background/50 backdrop-blur-sm hover:bg-background/80 rounded-full w-8 h-8 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0"
            onClick={toggleWishlist}
          >
            <Heart className={cn("w-4 h-4", isWishlisted ? "fill-primary text-primary" : "text-foreground")} />
          </Button>

          <div className="absolute bottom-4 left-4 z-10 flex gap-2">
            <Badge
              variant="secondary"
              className="bg-background/80 backdrop-blur-sm hover:bg-background border-none rounded-sm font-medium shadow-none px-2 py-0.5 uppercase tracking-wider text-[10px]"
            >
              {styleLabel}
            </Badge>
          </div>
        </div>

        <div className="space-y-1.5 px-1">
          <h3 className="font-serif text-xl font-medium tracking-tight text-foreground group-hover:text-primary transition-colors line-clamp-1">
            {design.title}
          </h3>
          <div className="flex items-center text-xs text-muted-foreground gap-2 font-medium tracking-wide uppercase">
            <span>{roomLabel}</span>
            {design.areaSqm && (
              <>
                <span className="w-1 h-1 rounded-full bg-border" />
                <span>{design.areaSqm} m²</span>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
