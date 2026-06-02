import { useRoute, Link } from "wouter";
import { useGetBlogPost, getGetBlogPostQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { ScrollReveal } from "@/components/ui/Animations";

export default function BlogPost() {
  const [, params] = useRoute("/blog/:id");
  const postId = params?.id ? parseInt(params.id) : 0;
  const { t, lang, isRtl } = useLanguage();
  const bp = t.blogPost;

  const { data: post, isLoading } = useGetBlogPost(postId, {
    query: { enabled: !!postId, queryKey: getGetBlogPostQueryKey(postId) }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pt-24 pb-32">
        <div className="container mx-auto max-w-3xl px-4">
          <Skeleton className="h-6 w-32 mb-12 rounded-sm" />
          <Skeleton className="h-12 w-full mb-6 rounded-sm" />
          <Skeleton className="h-4 w-48 mb-12 rounded-sm" />
          <Skeleton className="w-full aspect-video rounded-sm mb-12" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <h1 className="font-serif text-4xl mb-4">{bp.notFound}</h1>
        <Link href="/blog" className="text-primary hover:underline uppercase tracking-widest text-sm font-medium">
          {bp.returnToJournal}
        </Link>
      </div>
    );
  }

  return (
    <article className="min-h-screen bg-background pb-32">
      {post.coverImageUrl && (
        <motion.div
          className="w-full h-[50vh] md:h-[70vh] relative bg-muted overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <img src={post.coverImageUrl} alt={post.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
        </motion.div>
      )}

      <div className="container mx-auto max-w-3xl px-4 -mt-32 relative z-10">
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Link
            href="/blog"
            className="text-foreground hover:text-primary flex items-center gap-2 text-sm font-medium tracking-widest uppercase transition-colors mb-8 inline-flex bg-background/80 dark:bg-card/80 backdrop-blur px-4 py-2 rounded-sm border border-border group"
          >
            <ArrowLeft className={cn("w-4 h-4 group-hover:-translate-x-1 transition-transform", isRtl && "rotate-180")} />
            {bp.backToJournal}
          </Link>

          <div className="flex items-center gap-4 text-xs font-medium uppercase tracking-widest text-primary mb-6">
            <span>
              {post.publishedAt
                ? new Date(post.publishedAt).toLocaleDateString(lang === "ar" ? "ar-AE" : "en-US", { month: "long", day: "numeric", year: "numeric" })
                : t.blog.draft}
            </span>
            <span className="w-1 h-1 bg-primary/40 rounded-full" />
            <span>{bp.editorial}</span>
          </div>

          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-medium text-foreground leading-tight">
            {post.title}
          </h1>
        </motion.div>

        {/* Decorative divider before content */}
        <div className="mb-12 flex items-center gap-4">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-section-divider to-transparent dark:via-border" />
          <span className="text-primary text-xs">◆</span>
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-section-divider to-transparent dark:via-border" />
        </div>

        <ScrollReveal>
          <div className="prose prose-neutral dark:prose-invert prose-lg max-w-none prose-headings:font-serif prose-headings:font-medium prose-p:leading-relaxed prose-p:text-muted-foreground">
            {post.body.split('\n\n').map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </article>
  );
}
