import { Router, type IRouter } from "express";
import { eq, and, ilike, sql } from "drizzle-orm";
import { db, designsTable, categoriesTable } from "@workspace/db";
import {
  ListDesignsQueryParams,
  CreateDesignBody,
  GetDesignParams,
  UpdateDesignParams,
  UpdateDesignBody,
  DeleteDesignParams,
  ListDesignsResponse,
  ListFeaturedDesignsResponse,
  GetDesignResponse,
  UpdateDesignResponse,
  GetDesignStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function mapDesign(d: typeof designsTable.$inferSelect) {
  return {
    id: d.id,
    title: d.title,
    slug: d.slug,
    description: d.description ?? null,
    style: d.style,
    roomType: d.roomType,
    size: d.size,
    areaSqm: d.areaSqm != null ? parseFloat(d.areaSqm) : null,
    approximateCost: d.approximateCost != null ? parseFloat(d.approximateCost) : null,
    currency: d.currency,
    colorPalette: Array.isArray(d.colorPalette) ? d.colorPalette : [],
    materials: Array.isArray(d.materials) ? d.materials : [],
    coverImage: d.coverImage,
    images: Array.isArray(d.images) ? d.images : [],
    videoUrl: d.videoUrl ?? null,
    tags: Array.isArray(d.tags) ? d.tags : [],
    isFeatured: d.isFeatured,
    isPublished: d.isPublished,
    viewCount: d.viewCount,
    categoryId: d.categoryId ?? null,
    createdAt: d.createdAt.toISOString(),
  };
}

router.get("/designs", async (req, res): Promise<void> => {
  const params = ListDesignsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { style, room_type, size, search, featured, page = 1, per_page = 24 } = params.data;
  const conditions = [eq(designsTable.isPublished, true)];

  if (style) conditions.push(eq(designsTable.style, style));
  if (room_type) conditions.push(eq(designsTable.roomType, room_type));
  if (size) conditions.push(eq(designsTable.size, size));
  if (search) conditions.push(ilike(designsTable.title, `%${search}%`));
  if (featured === "true") conditions.push(eq(designsTable.isFeatured, true));

  const offset = (Number(page) - 1) * Number(per_page);

  const [rows, countResult] = await Promise.all([
    db.select().from(designsTable).where(and(...conditions)).limit(Number(per_page)).offset(offset).orderBy(sql`${designsTable.createdAt} desc`),
    db.select({ count: sql<number>`count(*)` }).from(designsTable).where(and(...conditions)),
  ]);

  res.json(ListDesignsResponse.parse({
    data: rows.map(mapDesign),
    total: Number(countResult[0].count),
    page: Number(page),
    perPage: Number(per_page),
  }));
});

router.get("/designs/featured", async (_req, res): Promise<void> => {
  const rows = await db.select().from(designsTable)
    .where(and(eq(designsTable.isPublished, true), eq(designsTable.isFeatured, true)))
    .limit(6)
    .orderBy(sql`${designsTable.createdAt} desc`);
  res.json(ListFeaturedDesignsResponse.parse(rows.map(mapDesign)));
});

router.get("/designs/stats", async (_req, res): Promise<void> => {
  const [total, byStyle, byRoom, bySize, totalRequests] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(designsTable).where(eq(designsTable.isPublished, true)),
    db.select({ style: designsTable.style, count: sql<number>`count(*)` }).from(designsTable).where(eq(designsTable.isPublished, true)).groupBy(designsTable.style),
    db.select({ roomType: designsTable.roomType, count: sql<number>`count(*)` }).from(designsTable).where(eq(designsTable.isPublished, true)).groupBy(designsTable.roomType),
    db.select({ size: designsTable.size, count: sql<number>`count(*)` }).from(designsTable).where(eq(designsTable.isPublished, true)).groupBy(designsTable.size),
    db.select({ count: sql<number>`count(*)` }).from(await import("@workspace/db").then(m => m.consultationRequestsTable)),
  ]);

  res.json(GetDesignStatsResponse.parse({
    totalDesigns: Number(total[0].count),
    byStyle: byStyle.map(r => ({ label: r.style, count: Number(r.count) })),
    byRoomType: byRoom.map(r => ({ label: r.roomType, count: Number(r.count) })),
    bySize: bySize.map(r => ({ label: r.size, count: Number(r.count) })),
    totalRequests: Number(totalRequests[0].count),
  }));
});

router.get("/designs/:id", async (req, res): Promise<void> => {
  const params = GetDesignParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db.select().from(designsTable).where(eq(designsTable.id, params.data.id));
  if (!row) { res.status(404).json({ error: "Design not found" }); return; }
  // increment view count
  await db.update(designsTable).set({ viewCount: row.viewCount + 1 }).where(eq(designsTable.id, row.id));
  res.json(GetDesignResponse.parse(mapDesign(row)));
});

router.post("/designs", async (req, res): Promise<void> => {
  const parsed = CreateDesignBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const slug = parsed.data.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") + "-" + Date.now();
  const [row] = await db.insert(designsTable).values({ ...parsed.data, slug }).returning();
  res.status(201).json(GetDesignResponse.parse(mapDesign(row)));
});

router.patch("/designs/:id", async (req, res): Promise<void> => {
  const params = UpdateDesignParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = UpdateDesignBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.update(designsTable).set(parsed.data).where(eq(designsTable.id, params.data.id)).returning();
  if (!row) { res.status(404).json({ error: "Design not found" }); return; }
  res.json(UpdateDesignResponse.parse(mapDesign(row)));
});

router.delete("/designs/:id", async (req, res): Promise<void> => {
  const params = DeleteDesignParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.delete(designsTable).where(eq(designsTable.id, params.data.id)).returning();
  if (!row) { res.status(404).json({ error: "Design not found" }); return; }
  res.sendStatus(204);
});

export default router;
