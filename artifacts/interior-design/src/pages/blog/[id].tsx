import { useRoute, Link } from "wouter";
import { useGetBlogPost, getGetBlogPostQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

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
        <div className="w-full h-[50vh] md:h-[70vh] relative bg-muted">
          <img src={post.coverImageUrl} alt={post.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        </div>
      )}

      <div className="container mx-auto max-w-3xl px-4 -mt-32 relative z-10">
        <div className="mb-12">
          <Link
            href="/blog"
            className="text-foreground hover:text-primary flex items-center gap-2 text-sm font-medium tracking-widest uppercase transition-colors mb-8 inline-flex bg-background/80 backdrop-blur px-4 py-2 rounded-sm border border-border"
          >
            <ArrowLeft className={cn("w-4 h-4", isRtl && "rotate-180")} />
            {bp.backToJournal}
          </Link>

          <div className="flex items-center gap-4 text-xs font-medium uppercase tracking-widest text-primary mb-6">
            <span>
              {post.publishedAt
                ? new Date(post.publishedAt).toLocaleDateString(lang === "ar" ? "ar-AE" : "en-US", { month: "long", day: "numeric", year: "numeric" })
                : t.blog.draft}
            </span>
            <span className="w-1 h-1 bg-border rounded-full" />
            <span>{bp.editorial}</span>
          </div>

          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-medium text-foreground leading-tight">
            {post.title}
          </h1>
        </div>

        <div className="prose prose-neutral dark:prose-invert prose-lg max-w-none prose-headings:font-serif prose-headings:font-medium prose-p:leading-relaxed">
          {post.body.split('\n\n').map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </div>
    </article>
  );
}
