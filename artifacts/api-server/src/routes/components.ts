import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, componentsTable } from "@workspace/db";
import { CreateComponentBody, ListComponentsQueryParams, ListComponentsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

function mapComponent(c: typeof componentsTable.$inferSelect) {
  return {
    id: c.id,
    name: c.name,
    description: c.description ?? null,
    price: c.price != null ? parseFloat(c.price) : null,
    materialType: c.materialType ?? null,
    dimensions: c.dimensions ?? null,
    manufacturer: c.manufacturer ?? null,
    images: Array.isArray(c.images) ? c.images : [],
    categoryId: c.categoryId,
  };
}

router.get("/components", async (req, res): Promise<void> => {
  const params = ListComponentsQueryParams.safeParse(req.query);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  let query = db.select().from(componentsTable);
  if (params.data.category_id) {
    const rows = await db.select().from(componentsTable).where(eq(componentsTable.categoryId, params.data.category_id));
    res.json(ListComponentsResponse.parse(rows.map(mapComponent)));
    return;
  }
  const rows = await query;
  res.json(ListComponentsResponse.parse(rows.map(mapComponent)));
});

router.post("/components", async (req, res): Promise<void> => {
  const parsed = CreateComponentBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.insert(componentsTable).values(parsed.data).returning();
  res.status(201).json(mapComponent(row));
});

export default router;
