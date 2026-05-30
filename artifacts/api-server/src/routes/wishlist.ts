import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, wishlistsTable } from "@workspace/db";
import { AddToWishlistBody, GetWishlistResponse, AddToWishlistResponse, RemoveFromWishlistParams, RemoveFromWishlistResponse } from "@workspace/api-zod";

const router: IRouter = Router();

async function getOrCreateWishlist(sessionId: string) {
  const [existing] = await db.select().from(wishlistsTable).where(eq(wishlistsTable.sessionId, sessionId));
  if (existing) return existing;
  const [created] = await db.insert(wishlistsTable).values({ sessionId, designIds: [] }).returning();
  return created;
}

router.get("/wishlist", async (req, res): Promise<void> => {
  const sessionId = (req.cookies?.session_id as string) || "anonymous";
  const wishlist = await getOrCreateWishlist(sessionId);
  res.json(GetWishlistResponse.parse({ designIds: wishlist.designIds }));
});

router.post("/wishlist", async (req, res): Promise<void> => {
  const parsed = AddToWishlistBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const sessionId = (req.cookies?.session_id as string) || "anonymous";
  const wishlist = await getOrCreateWishlist(sessionId);
  const ids = Array.isArray(wishlist.designIds) ? wishlist.designIds : [];
  if (!ids.includes(parsed.data.designId)) {
    ids.push(parsed.data.designId);
    await db.update(wishlistsTable).set({ designIds: ids, updatedAt: new Date() }).where(eq(wishlistsTable.sessionId, sessionId));
  }
  res.json(AddToWishlistResponse.parse({ designIds: ids }));
});

router.delete("/wishlist/:designId", async (req, res): Promise<void> => {
  const params = RemoveFromWishlistParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const sessionId = (req.cookies?.session_id as string) || "anonymous";
  const wishlist = await getOrCreateWishlist(sessionId);
  const ids = (Array.isArray(wishlist.designIds) ? wishlist.designIds : []).filter(id => id !== params.data.designId);
  await db.update(wishlistsTable).set({ designIds: ids, updatedAt: new Date() }).where(eq(wishlistsTable.sessionId, sessionId));
  res.json(RemoveFromWishlistResponse.parse({ designIds: ids }));
});

export default router;
