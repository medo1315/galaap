import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, blogPostsTable } from "@workspace/db";
import {
  CreateBlogPostBody,
  GetBlogPostParams,
  GetBlogPostResponse,
  ListBlogPostsResponse,
} from "@workspace/api-zod";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

function mapPost(p: typeof blogPostsTable.$inferSelect) {
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    body: p.body,
    coverImageUrl: p.coverImageUrl ?? null,
    isPublished: p.isPublished,
    publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null,
    viewCount: p.viewCount,
    createdAt: p.createdAt.toISOString(),
  };
}

router.get("/blog", async (_req, res): Promise<void> => {
  const rows = await db.select().from(blogPostsTable)
    .where(eq(blogPostsTable.isPublished, true))
    .orderBy(sql`${blogPostsTable.createdAt} desc`);
  res.json(ListBlogPostsResponse.parse(rows.map(mapPost)));
});

router.get("/blog/:id", async (req, res): Promise<void> => {
  const params = GetBlogPostParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.select().from(blogPostsTable).where(eq(blogPostsTable.id, params.data.id));
  if (!row) { res.status(404).json({ error: "Post not found" }); return; }
  await db.update(blogPostsTable).set({ viewCount: row.viewCount + 1 }).where(eq(blogPostsTable.id, row.id));
  res.json(GetBlogPostResponse.parse(mapPost(row)));
});

router.post("/blog", async (req, res): Promise<void> => {
  const parsed = CreateBlogPostBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const slug = parsed.data.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") + "-" + Date.now();
  const [row] = await db.insert(blogPostsTable).values({ ...parsed.data, slug, publishedAt: new Date() }).returning();
  res.status(201).json(GetBlogPostResponse.parse(mapPost(row)));
});

export default router;
