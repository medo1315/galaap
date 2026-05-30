import { Router, type IRouter } from "express";
import { db, categoriesTable } from "@workspace/db";
import { CreateCategoryBody, ListCategoriesResponse } from "@workspace/api-zod";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

function mapCategory(c: typeof categoriesTable.$inferSelect) {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    parentId: c.parentId ?? null,
    icon: c.icon ?? null,
    sortOrder: c.sortOrder,
  };
}

router.get("/categories", async (_req, res): Promise<void> => {
  const rows = await db.select().from(categoriesTable).orderBy(sql`${categoriesTable.sortOrder} asc`);
  res.json(ListCategoriesResponse.parse(rows.map(mapCategory)));
});

router.post("/categories", async (req, res): Promise<void> => {
  const parsed = CreateCategoryBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.insert(categoriesTable).values(parsed.data).returning();
  res.status(201).json(mapCategory(row));
});

export default router;
