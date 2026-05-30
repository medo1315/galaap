import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, testimonialsTable } from "@workspace/db";
import { CreateTestimonialBody, ListTestimonialsResponse } from "@workspace/api-zod";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

function mapTestimonial(t: typeof testimonialsTable.$inferSelect) {
  return {
    id: t.id,
    clientName: t.clientName,
    city: t.city ?? null,
    quote: t.quote,
    rating: t.rating,
    avatarUrl: t.avatarUrl ?? null,
  };
}

router.get("/testimonials", async (_req, res): Promise<void> => {
  const rows = await db.select().from(testimonialsTable)
    .where(eq(testimonialsTable.isPublished, true))
    .orderBy(sql`${testimonialsTable.sortOrder} asc`);
  res.json(ListTestimonialsResponse.parse(rows.map(mapTestimonial)));
});

router.post("/testimonials", async (req, res): Promise<void> => {
  const parsed = CreateTestimonialBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.insert(testimonialsTable).values(parsed.data).returning();
  res.status(201).json(mapTestimonial(row));
});

export default router;
