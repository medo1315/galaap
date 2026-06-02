import { Link } from "wouter";
import { useListBlogPosts } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/Animations";

export default function BlogIndex() {
  const { t, lang } = useLanguage();
  const b = t.blog;
  const { data: posts, isLoading } = useListBlogPosts();

  return (
    <div className="min-h-screen bg-background pt-24 pb-32">
      <div className="container mx-auto px-4 md:px-8">
        <ScrollReveal>
          <div className="max-w-3xl space-y-4 mb-16">
            <span className="text-primary font-medium tracking-[0.2em] uppercase text-sm">{b.label}</span>
            <h1 className="font-serif text-5xl md:text-6xl font-medium text-foreground">{b.heading}</h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">{b.description}</p>
          </div>
        </ScrollReveal>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="w-full aspect-video rounded-sm" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-8 w-3/4" />
              </div>
            ))
          ) : posts?.length ? (
            posts.map((post) => (
              <StaggerItem key={post.id}>
                <Link href={`/blog/${post.id}`}>
                  <motion.article
                    className="group cursor-pointer space-y-6"
                    whileHover={{ y: -6 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="relative aspect-video overflow-hidden bg-muted rounded-sm">
                      {post.coverImageUrl && (
                        <img
                          src={post.coverImageUrl}
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                      )}
                      {/* Hover overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <span className="text-white text-xs uppercase tracking-[0.3em] font-medium bg-primary/80 backdrop-blur-sm px-4 py-2 rounded-sm transform scale-90 group-hover:scale-100 transition-transform duration-300">
                          Read
                        </span>
                      </div>
                    </div>
                    <div className="space-y-3 px-2">
                      <div className="flex justify-between items-center text-xs font-medium uppercase tracking-widest text-muted-foreground">
                        <span>
                          {post.publishedAt
                            ? new Date(post.publishedAt).toLocaleDateString(lang === "ar" ? "ar-AE" : "en-US", { month: "long", day: "numeric", year: "numeric" })
                            : b.draft}
                        </span>
                        {post.viewCount !== undefined && <span>{post.viewCount} {b.views}</span>}
                      </div>
                      <h2 className="font-serif text-2xl lg:text-3xl font-medium text-foreground group-hover:text-primary transition-colors duration-300 leading-tight">
                        {post.title}
                      </h2>
                    </div>
                  </motion.article>
                </Link>
              </StaggerItem>
            ))
          ) : (
            <motion.div
              className="col-span-full py-24 text-center border border-dashed border-border rounded-sm"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <h3 className="font-serif text-2xl mb-2 text-foreground">{b.noArticles}</h3>
              <p className="text-muted-foreground">{b.noArticlesHint}</p>
            </motion.div>
          )}
        </StaggerContainer>
      </div>
    </div>
  );
}
